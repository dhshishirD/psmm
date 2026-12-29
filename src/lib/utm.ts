import { Platform } from './types';

export function sanitizeSlug(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
}

export function slugify(input: string): string {
  const base = input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 28);
  const rand = Math.random().toString(36).slice(2, 6);
  return base ? `${base}-${rand}` : `go-${rand}`;
}

export function buildUtmUrl(
  destinationUrl: string,
  platform: Platform | 'bio',
  campaign: string,
  postId?: string
): string {
  if (!destinationUrl) return '';
  try {
    const url = new URL(destinationUrl);
    url.searchParams.set('utm_source', platform);
    url.searchParams.set('utm_medium', 'social');
    if (campaign) {
      url.searchParams.set('utm_campaign', campaign.toLowerCase().replace(/\s+/g, '_'));
    }
    if (postId) {
      url.searchParams.set('utm_content', postId.slice(0, 12));
    }
    return url.toString();
  } catch {
    return destinationUrl;
  }
}

export function buildTrackingLink(appUrl: string, slug: string, platform?: Platform | 'bio'): string {
  const cleanBase = (appUrl || 'http://localhost:3000').replace(/\/+$/, '');
  const p = platform ? `?p=${platform}` : '';
  return `${cleanBase}/go/${slug}${p}`;
}
