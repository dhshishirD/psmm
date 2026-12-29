import {
  AppSettings,
  Platform,
  PlatformPublishResult,
  PostRecord,
} from './types';
import { buildTrackingLink, buildUtmUrl } from './utm';

function stripUrlsFromText(text: string): string {
  return text
    .replace(/https?:\/\/\S+/gi, '')
    .replace(/\b(?:herewegrow\.pro|smm\.herewegrow\.pro)(?:\/\S*)?/gi, '')
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function getCaptionForPlatform(
  post: PostRecord,
  platform: Platform,
  trackingUrl: string
): string {
  const rawBase = post.platformCaptions?.[platform]?.trim() || post.caption.trim();
  const placement = post.linkPlacement || 'first_comment';

  // Always keep raw URLs out of TikTok, Instagram, and Pinterest captions
  // (and out of Facebook/YouTube captions when First Comment mode is active)
  const shouldStripUrls =
    platform === 'tiktok' ||
    platform === 'instagram' ||
    platform === 'pinterest' ||
    placement === 'first_comment';

  const base = shouldStripUrls ? stripUrlsFromText(rawBase) : rawBase;
  if (!trackingUrl) return base;

  if (platform === 'facebook' || platform === 'youtube') {
    return placement === 'caption' ? `${base}\n\n🔗 ${trackingUrl}` : base;
  }
  if (platform === 'instagram' || platform === 'tiktok') {
    return base.includes('link in bio') || base.includes('/links')
      ? base
      : `${base}\n\n👉 Link in bio`;
  }
  return base;
}

function getFirstCommentForPost(post: PostRecord, trackingUrl: string): string {
  if (!trackingUrl || post.linkPlacement === 'caption') return '';
  const prefix = post.firstCommentText?.trim() || '📌 Read the full guide & resources here:';
  return `${prefix} ${trackingUrl}`;
}

async function publishToN8n(
  webhookUrl: string,
  post: PostRecord,
  platform: Platform,
  caption: string,
  trackingUrl: string
): Promise<PlatformPublishResult> {
  const firstComment = getFirstCommentForPost(post, trackingUrl);
  const res = await fetch(webhookUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      postId: post.id,
      platform,
      title: post.title,
      caption,
      mediaUrl: post.mediaUrl,
      mediaType: post.mediaType,
      thumbnailUrl: post.thumbnailUrl || '',
      destinationUrl: trackingUrl || post.destinationUrl,
      linkPlacement: post.linkPlacement || 'first_comment',
      firstComment,
      pinterestBoardId: post.pinterestBoardId,
    }),
  });

  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`n8n webhook error (${res.status}): ${text.slice(0, 200)}`);
  }

  const data = (await res.json().catch(() => ({}))) as {
    id?: string;
    url?: string;
  };
  return {
    ok: true,
    mode: 'n8n',
    externalId: data.id || `n8n_${platform}_${Date.now()}`,
    externalUrl: data.url,
    publishedAt: new Date().toISOString(),
  };
}

async function publishFacebook(
  settings: AppSettings,
  post: PostRecord,
  caption: string,
  trackingUrl: string
): Promise<PlatformPublishResult> {
  if (!settings.metaPageId || !settings.metaAccessToken) {
    return {
      ok: true,
      mode: 'simulated',
      externalId: `fb_sim_${Date.now()}`,
      publishedAt: new Date().toISOString(),
    };
  }

  const endpoint =
    post.mediaType === 'image' && post.mediaUrl
      ? `https://graph.facebook.com/v21.0/${settings.metaPageId}/photos`
      : `https://graph.facebook.com/v21.0/${settings.metaPageId}/feed`;

  const params = new URLSearchParams({
    access_token: settings.metaAccessToken,
  });

  if (post.mediaType === 'image' && post.mediaUrl) {
    params.set('url', post.mediaUrl);
    params.set('caption', caption);
  } else {
    params.set('message', caption);
    if (trackingUrl) params.set('link', trackingUrl);
  }

  const res = await fetch(endpoint, { method: 'POST', body: params });
  const data = (await res.json()) as { id?: string; error?: { message?: string } };
  if (!res.ok || data.error) {
    throw new Error(data.error?.message || `Facebook API error ${res.status}`);
  }

  return {
    ok: true,
    mode: 'live',
    externalId: data.id,
    publishedAt: new Date().toISOString(),
  };
}

async function publishInstagram(
  settings: AppSettings,
  post: PostRecord,
  caption: string
): Promise<PlatformPublishResult> {
  if (!settings.metaIgUserId || !settings.metaAccessToken) {
    return {
      ok: true,
      mode: 'simulated',
      externalId: `ig_sim_${Date.now()}`,
      publishedAt: new Date().toISOString(),
    };
  }

  if (!post.mediaUrl || post.mediaType === 'none') {
    throw new Error('Instagram requires an image or video URL');
  }

  // Step 1: Create media container
  const createParams = new URLSearchParams({
    access_token: settings.metaAccessToken,
    caption,
  });
  if (post.mediaType === 'video') {
    createParams.set('media_type', 'REELS');
    createParams.set('video_url', post.mediaUrl);
    if (post.thumbnailUrl) {
      createParams.set('cover_url', post.thumbnailUrl);
    }
  } else {
    createParams.set('image_url', post.mediaUrl);
  }

  const createRes = await fetch(
    `https://graph.facebook.com/v21.0/${settings.metaIgUserId}/media`,
    { method: 'POST', body: createParams }
  );
  const created = (await createRes.json()) as { id?: string; error?: { message?: string } };
  if (!createRes.ok || !created.id) {
    throw new Error(created.error?.message || 'Instagram container creation failed');
  }

  // Step 2: Publish container
  const pubParams = new URLSearchParams({
    access_token: settings.metaAccessToken,
    creation_id: created.id,
  });
  const pubRes = await fetch(
    `https://graph.facebook.com/v21.0/${settings.metaIgUserId}/media_publish`,
    { method: 'POST', body: pubParams }
  );
  const published = (await pubRes.json()) as { id?: string; error?: { message?: string } };
  if (!pubRes.ok || !published.id) {
    throw new Error(published.error?.message || 'Instagram publish failed');
  }

  return {
    ok: true,
    mode: 'live',
    externalId: published.id,
    publishedAt: new Date().toISOString(),
  };
}

async function publishPinterest(
  settings: AppSettings,
  post: PostRecord,
  caption: string,
  trackingUrl: string
): Promise<PlatformPublishResult> {
  if (!settings.pinterestAccessToken) {
    return {
      ok: true,
      mode: 'simulated',
      externalId: `pin_sim_${Date.now()}`,
      publishedAt: new Date().toISOString(),
    };
  }

  const boardId = post.pinterestBoardId || settings.pinterestDefaultBoardId;
  if (!boardId) {
    throw new Error('Pinterest Board ID is required');
  }
  if (!post.mediaUrl) {
    throw new Error('Pinterest Pin requires an image URL');
  }

  const res = await fetch('https://api.pinterest.com/v5/pins', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${settings.pinterestAccessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      board_id: boardId,
      title: post.title.slice(0, 100),
      description: caption.slice(0, 500),
      link: trackingUrl || buildUtmUrl(post.destinationUrl, 'pinterest', post.campaign, post.id),
      media_source: {
        source_type: 'image_url',
        url: post.mediaUrl,
      },
    }),
  });

  const data = (await res.json()) as { id?: string; message?: string };
  if (!res.ok || !data.id) {
    throw new Error(data.message || `Pinterest API error ${res.status}`);
  }

  return {
    ok: true,
    mode: 'live',
    externalId: data.id,
    externalUrl: `https://www.pinterest.com/pin/${data.id}/`,
    publishedAt: new Date().toISOString(),
  };
}

async function publishTikTok(
  settings: AppSettings,
  post: PostRecord,
  caption: string
): Promise<PlatformPublishResult> {
  if (!settings.tiktokAccessToken) {
    return {
      ok: true,
      mode: 'simulated',
      externalId: `tt_sim_${Date.now()}`,
      publishedAt: new Date().toISOString(),
    };
  }

  if (post.mediaType !== 'video' || !post.mediaUrl) {
    throw new Error('TikTok requires a public video URL');
  }

  const res = await fetch('https://open.tiktokapis.com/v2/post/publish/video/init/', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${settings.tiktokAccessToken}`,
      'Content-Type': 'application/json; charset=UTF-8',
    },
    body: JSON.stringify({
      post_info: {
        title: caption.slice(0, 2200),
        privacy_level: 'SELF_ONLY',
      },
      source_info: {
        source: 'PULL_FROM_URL',
        video_url: post.mediaUrl,
      },
    }),
  });

  const data = (await res.json()) as {
    data?: { publish_id?: string };
    error?: { message?: string };
  };
  if (!res.ok || !data.data?.publish_id) {
    throw new Error(data.error?.message || `TikTok API error ${res.status}`);
  }

  return {
    ok: true,
    mode: 'live',
    externalId: data.data.publish_id,
    publishedAt: new Date().toISOString(),
  };
}

async function publishYouTube(
  settings: AppSettings,
  post: PostRecord
): Promise<PlatformPublishResult> {
  if (
    !settings.youtubeClientId ||
    !settings.youtubeClientSecret ||
    !settings.youtubeRefreshToken
  ) {
    return {
      ok: true,
      mode: 'simulated',
      externalId: `yt_sim_${Date.now()}`,
      publishedAt: new Date().toISOString(),
    };
  }

  // Note: YouTube resumable video upload requires streaming the video binary.
  // When credentials are configured, refresh token exchange can be used here
  // or delegated to your n8n YouTube node for large files.
  throw new Error(
    'YouTube direct binary upload is best routed via n8n webhook or a local video file stream'
  );
}

function hasDirectCredentials(platform: Platform, settings: AppSettings): boolean {
  switch (platform) {
    case 'facebook':
      return Boolean(settings.metaPageId && settings.metaAccessToken);
    case 'instagram':
      return Boolean(settings.metaIgUserId && settings.metaAccessToken);
    case 'pinterest':
      return Boolean(settings.pinterestAccessToken);
    case 'tiktok':
      return Boolean(settings.tiktokAccessToken);
    case 'youtube':
    case 'linkedin':
      return false;
  }
}

export async function publishPostToPlatforms(
  post: PostRecord,
  settings: AppSettings
): Promise<Partial<Record<Platform, PlatformPublishResult>>> {
  const results: Partial<Record<Platform, PlatformPublishResult>> = {
    ...post.publishResults,
  };

  for (const platform of post.platforms) {
    const trackingUrl = post.destinationUrl
      ? buildTrackingLink(settings.appUrl, post.shortSlug, platform)
      : '';
    const caption = getCaptionForPlatform(post, platform, trackingUrl);

    try {
      // Direct API credentials (when configured) take priority per platform;
      // otherwise fall back to the Make.com / n8n webhook bridge.
      if (!hasDirectCredentials(platform, settings) && settings.n8nWebhookUrl) {
        results[platform] = await publishToN8n(
          settings.n8nWebhookUrl,
          post,
          platform,
          caption,
          trackingUrl
        );
        continue;
      }

      if (platform === 'facebook') {
        results[platform] = await publishFacebook(settings, post, caption, trackingUrl);
      } else if (platform === 'instagram') {
        results[platform] = await publishInstagram(settings, post, caption);
      } else if (platform === 'pinterest') {
        results[platform] = await publishPinterest(settings, post, caption, trackingUrl);
      } else if (platform === 'tiktok') {
        results[platform] = await publishTikTok(settings, post, caption);
      } else if (platform === 'youtube') {
        results[platform] = await publishYouTube(settings, post);
      } else if (platform === 'linkedin') {
        // LinkedIn is published through the Make.com/n8n webhook bridge;
        // without a webhook configured it runs in simulation mode.
        results[platform] = {
          ok: true,
          mode: 'simulated',
          externalId: `li_sim_${Date.now()}`,
          publishedAt: new Date().toISOString(),
        };
      }
    } catch (err) {
      results[platform] = {
        ok: false,
        mode: 'live',
        error: err instanceof Error ? err.message : 'Unknown publishing error',
        publishedAt: new Date().toISOString(),
      };
    }
  }

  return results;
}
