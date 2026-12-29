export type Platform =
  | 'facebook'
  | 'instagram'
  | 'youtube'
  | 'tiktok'
  | 'pinterest'
  | 'linkedin';

export type PostStatus = 'draft' | 'scheduled' | 'publishing' | 'published' | 'failed';

export interface PlatformPublishResult {
  ok: boolean;
  mode: 'live' | 'n8n' | 'simulated';
  externalId?: string;
  externalUrl?: string;
  error?: string;
  publishedAt: string;
}

export interface PlatformMetrics {
  views: number;
  likes: number;
  comments: number;
  shares: number;
}

export interface PostRecord {
  id: string;
  title: string;
  caption: string;
  platformCaptions: Partial<Record<Platform, string>>;
  mediaUrl: string;
  mediaType: 'image' | 'video' | 'none';
  thumbnailUrl?: string;
  destinationUrl: string;
  campaign: string;
  shortSlug: string;
  linkPlacement?: 'first_comment' | 'caption';
  firstCommentText?: string;
  pinterestBoardId?: string;
  addToBioLinks: boolean;
  platforms: Platform[];
  scheduledAt: string | null;
  status: PostStatus;
  publishResults: Partial<Record<Platform, PlatformPublishResult>>;
  metrics: Partial<Record<Platform, PlatformMetrics>>;
  createdAt: string;
  updatedAt: string;
}

export interface ClickEvent {
  id: string;
  slug: string;
  postId: string | null;
  platform: Platform | 'bio';
  destinationUrl: string;
  referer: string;
  userAgent: string;
  createdAt: string;
}

export interface BioLink {
  id: string;
  title: string;
  url: string;
  slug: string;
  postId?: string;
  active: boolean;
  createdAt: string;
}

export interface AppSettings {
  appUrl: string;
  n8nWebhookUrl: string;
  bioTitle: string;
  bioSubtitle: string;
  metaPageId: string;
  metaIgUserId: string;
  metaAccessToken: string;
  youtubeClientId: string;
  youtubeClientSecret: string;
  youtubeRefreshToken: string;
  pinterestAccessToken: string;
  pinterestDefaultBoardId: string;
  tiktokAccessToken: string;
}

export const ALL_PLATFORMS: {
  id: Platform;
  label: string;
  short: string;
  color: string;
  linkBehavior: string;
}[] = [
  {
    id: 'facebook',
    label: 'Facebook Page',
    short: 'FB',
    color: 'bg-blue-600',
    linkBehavior: 'Direct clickable link in post or first comment',
  },
  {
    id: 'instagram',
    label: 'Instagram',
    short: 'IG',
    color: 'bg-pink-600',
    linkBehavior: 'No caption links — routes traffic via /links bio page',
  },
  {
    id: 'youtube',
    label: 'YouTube',
    short: 'YT',
    color: 'bg-red-600',
    linkBehavior: 'Clickable link in video description & pinned comment',
  },
  {
    id: 'tiktok',
    label: 'TikTok',
    short: 'TT',
    color: 'bg-slate-900',
    linkBehavior: 'No caption links — routes traffic via /links bio page',
  },
  {
    id: 'pinterest',
    label: 'Pinterest',
    short: 'PIN',
    color: 'bg-rose-600',
    linkBehavior: 'Direct destination link on every Pin (high-intent traffic)',
  },
  {
    id: 'linkedin',
    label: 'LinkedIn',
    short: 'IN',
    color: 'bg-sky-700',
    linkBehavior: 'Direct clickable link in post (strong for career content)',
  },
];
