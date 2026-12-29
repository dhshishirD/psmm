'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import {
  Calendar,
  Check,
  Image as ImageIcon,
  Link2,
  MessageSquare,
  Send,
  Sliders,
  Upload,
} from 'lucide-react';
import { PlatformIcon } from '@/components/PlatformIcons';
import { ALL_PLATFORMS, Platform } from '@/lib/types';

export default function ComposePage() {
  const router = useRouter();
  const [title, setTitle] = useState('');
  const [caption, setCaption] = useState('');
  const [destinationUrl, setDestinationUrl] = useState('');
  const [campaign, setCampaign] = useState('organic_funnel');
  const [customSlug, setCustomSlug] = useState('');
  const [linkPlacement, setLinkPlacement] = useState<'first_comment' | 'caption'>(
    'first_comment'
  );
  const [firstCommentText, setFirstCommentText] = useState(
    '📌 Read the full guide & resources here:'
  );
  const [mediaUrl, setMediaUrl] = useState('');
  const [mediaType, setMediaType] = useState<'image' | 'video' | 'none'>('image');
  const [thumbnailUrl, setThumbnailUrl] = useState('');
  const [uploadingField, setUploadingField] = useState<'media' | 'thumb' | null>(null);
  const [pinterestBoardId, setPinterestBoardId] = useState('');
  const [addToBioLinks, setAddToBioLinks] = useState(true);
  const [platforms, setPlatforms] = useState<Platform[]>([
    'facebook',
    'instagram',
    'linkedin',
  ]);
  const [platformCaptions, setPlatformCaptions] = useState<
    Partial<Record<Platform, string>>
  >({});
  const [scheduledAt, setScheduledAt] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const hasCaptionUrl = /(https?:\/\/\S+|\bherewegrow\.pro\S*)/i.test(caption);
  const flaggedWords = [
    'ভুয়া',
    'fake',
    'guaranteed job',
    '100% job',
    'visa guarantee',
    'bkash',
    'nagad',
  ].filter((w) => caption.toLowerCase().includes(w));

  function togglePlatform(id: Platform) {
    setPlatforms((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]
    );
  }

  async function handleFileUpload(
    file: File | undefined,
    target: 'media' | 'thumb'
  ) {
    if (!file) return;
    setError('');
    setUploadingField(target);
    try {
      const form = new FormData();
      form.append('file', file);
      const res = await fetch('/api/media/upload', {
        method: 'POST',
        body: form,
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || 'Upload failed');
        return;
      }
      if (target === 'media') {
        setMediaUrl(json.url);
        setMediaType(json.mediaType);
      } else {
        setThumbnailUrl(json.url);
      }
    } catch {
      setError('Upload failed.');
    } finally {
      setUploadingField(null);
    }
  }

  async function submit(publishNow: boolean) {
    setError('');
    if (!title.trim() || !caption.trim()) {
      setError('Please enter a post title and caption.');
      return;
    }
    if (platforms.length === 0) {
      setError('Select at least one platform.');
      return;
    }
    if (!publishNow && !scheduledAt) {
      setError('Pick a schedule date/time or click Publish Now.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          caption,
          platformCaptions,
          mediaUrl,
          mediaType: mediaUrl ? mediaType : 'none',
          thumbnailUrl,
          destinationUrl,
          campaign,
          customSlug,
          linkPlacement,
          firstCommentText,
          pinterestBoardId,
          addToBioLinks,
          platforms,
          scheduledAt: publishNow ? null : new Date(scheduledAt).toISOString(),
          publishNow,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || 'Failed to save post');
        setSubmitting(false);
        return;
      }
      router.push('/');
    } catch {
      setError('Network error while saving post.');
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="border-b border-zinc-200/80 pb-5">
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900">
          Compose Post
        </h1>
        <p className="text-sm text-zinc-500 mt-1">
          Draft once, tailor per channel, attach your website link, and schedule.
        </p>
      </div>

      {error && (
        <div className="rounded-lg bg-rose-50 border border-rose-200 px-4 py-3 text-xs font-medium text-rose-700">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Studio */}
        <div className="lg:col-span-2 space-y-5">
          <div className="rounded-xl bg-white border border-zinc-200/90 p-5 space-y-4 shadow-2xs">
            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                Post Title
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., 5 CV Mistakes Costing You Interviews"
                className="w-full rounded-lg border border-zinc-200 px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-zinc-900/15 focus:border-zinc-400"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold text-zinc-700">
                  Master Caption
                </label>
                <span className="text-[11px] font-mono text-zinc-400 tabular-nums">
                  {caption.length} chars
                </span>
              </div>
              <textarea
                rows={5}
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                placeholder="Write your main post copy here..."
                className="w-full rounded-lg border border-zinc-200 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-zinc-900/15 focus:border-zinc-400"
              />
              {(hasCaptionUrl || flaggedWords.length > 0) && (
                <div className="mt-2 rounded-lg bg-amber-50 border border-amber-200 px-3 py-2 text-xs text-amber-900 space-y-1">
                  {hasCaptionUrl && (
                    <div className="flex items-center justify-between gap-2">
                      <span>
                        <strong>Policy &amp; Reach Alert:</strong> Put website links in Target Website URL below instead of the caption (external URLs in TikTok/IG captions trigger spam flags and hurt FB reach).
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setCaption((c) =>
                            c
                              .replace(/https?:\/\/\S+/gi, '')
                              .replace(/\bherewegrow\.pro\S*/gi, '')
                              .replace(/[ \t]{2,}/g, ' ')
                              .trim()
                          )
                        }
                        className="shrink-0 px-2 py-1 rounded bg-amber-900 text-white text-[11px] font-medium cursor-pointer"
                      >
                        Strip URL
                      </button>
                    </div>
                  )}
                  {flaggedWords.length > 0 && (
                    <div>
                      <strong>Risky trigger word(s) for TikTok/Meta filters:</strong>{' '}
                      <code>{flaggedWords.join(', ')}</code> — rephrase positively (e.g. &ldquo;verified career tips&rdquo;) to avoid automated removal.
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
              <div className="sm:col-span-2">
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-semibold text-zinc-700">
                    Media URL (Image or MP4 Video)
                  </label>
                  <label className="inline-flex items-center gap-1 text-[11px] font-semibold text-zinc-700 hover:text-zinc-900 cursor-pointer">
                    <Upload className="h-3 w-3" />
                    {uploadingField === 'media' ? 'Uploading...' : 'Upload to R2'}
                    <input
                      type="file"
                      accept="video/mp4,video/quicktime,video/webm,image/*"
                      className="hidden"
                      onChange={(e) => handleFileUpload(e.target.files?.[0], 'media')}
                    />
                  </label>
                </div>
                <div className="relative">
                  <ImageIcon className="h-4 w-4 text-zinc-400 absolute left-3 top-2.5" />
                  <input
                    type="url"
                    value={mediaUrl}
                    onChange={(e) => setMediaUrl(e.target.value)}
                    placeholder="https://smm.herewegrow.pro/media/video.mp4"
                    className="w-full rounded-lg border border-zinc-200 pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-zinc-900/15 focus:border-zinc-400"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                  Format
                </label>
                <select
                  value={mediaType}
                  onChange={(e) =>
                    setMediaType(e.target.value as 'image' | 'video' | 'none')
                  }
                  className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm bg-white"
                >
                  <option value="image">Image / Pin</option>
                  <option value="video">Video / Reel / Short</option>
                  <option value="none">Text Only</option>
                </select>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold text-zinc-700">
                  Thumbnail / Cover Image URL (Optional — for Reels &amp; Videos)
                </label>
                <label className="inline-flex items-center gap-1 text-[11px] font-semibold text-zinc-700 hover:text-zinc-900 cursor-pointer">
                  <Upload className="h-3 w-3" />
                  {uploadingField === 'thumb' ? 'Uploading...' : 'Upload Cover'}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handleFileUpload(e.target.files?.[0], 'thumb')}
                  />
                </label>
              </div>
              <input
                type="url"
                value={thumbnailUrl}
                onChange={(e) => setThumbnailUrl(e.target.value)}
                placeholder="https://smm.herewegrow.pro/media/cover.jpg"
                className="w-full rounded-lg border border-zinc-200 px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-zinc-900/15 focus:border-zinc-400"
              />
            </div>
          </div>

          {/* Website Traffic & UTM */}
          <div className="rounded-xl bg-white border border-zinc-200/90 p-5 space-y-4 shadow-2xs">
            <div className="flex items-center gap-2 text-sm font-semibold text-zinc-900">
              <Link2 className="h-4 w-4 text-zinc-500" />
              Website Destination &amp; Link Placement
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                  Target Website URL
                </label>
                <input
                  type="url"
                  value={destinationUrl}
                  onChange={(e) => setDestinationUrl(e.target.value)}
                  placeholder="https://herewegrow.pro/careers"
                  className="w-full rounded-lg border border-zinc-200 px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-zinc-900/15 focus:border-zinc-400"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                  Campaign Tag
                </label>
                <input
                  type="text"
                  value={campaign}
                  onChange={(e) => setCampaign(e.target.value)}
                  placeholder="career_funnel"
                  className="w-full rounded-lg border border-zinc-200 px-3.5 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-zinc-900/15 focus:border-zinc-400"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                  Custom Short Link Slug (Optional)
                </label>
                <div className="flex items-center rounded-lg border border-zinc-200 overflow-hidden">
                  <span className="px-2.5 py-2 text-xs font-mono bg-zinc-50 text-zinc-500 border-r border-zinc-200">
                    /go/
                  </span>
                  <input
                    type="text"
                    value={customSlug}
                    onChange={(e) => setCustomSlug(e.target.value)}
                    placeholder="rocket-focus"
                    className="w-full px-3 py-2 text-xs font-mono focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                  Where to Put Link (Reach Protection)
                </label>
                <select
                  value={linkPlacement}
                  onChange={(e) =>
                    setLinkPlacement(e.target.value as 'first_comment' | 'caption')
                  }
                  className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-xs bg-white font-medium"
                >
                  <option value="first_comment">
                    First Comment (Higher Organic Reach)
                  </option>
                  <option value="caption">Inside Post Caption</option>
                </select>
              </div>
            </div>

            {linkPlacement === 'first_comment' && (
              <div>
                <label className="flex items-center gap-1.5 text-xs font-semibold text-zinc-700 mb-1.5">
                  <MessageSquare className="h-3.5 w-3.5 text-zinc-500" />
                  First Comment Text (tracked link auto-appended)
                </label>
                <input
                  type="text"
                  value={firstCommentText}
                  onChange={(e) => setFirstCommentText(e.target.value)}
                  className="w-full rounded-lg border border-zinc-200 px-3.5 py-2 text-xs focus:outline-none focus:border-zinc-400"
                />
              </div>
            )}

            <label className="flex items-center gap-2.5 text-xs text-zinc-600 cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={addToBioLinks}
                onChange={(e) => setAddToBioLinks(e.target.checked)}
                className="rounded border-zinc-300 text-zinc-900"
              />
              <span>
                Also add this destination to my <code className="text-zinc-900">/links</code> Bio Page (captures Instagram &amp; TikTok visitors)
              </span>
            </label>
          </div>

          {/* Per-Platform Caption Overrides */}
          <div className="rounded-xl bg-white border border-zinc-200/90 p-5 space-y-3.5 shadow-2xs">
            <div className="flex items-center gap-2 text-sm font-semibold text-zinc-900">
              <Sliders className="h-4 w-4 text-zinc-500" />
              Channel Caption Overrides (Optional)
            </div>
            {platforms.map((pid) => {
              const meta = ALL_PLATFORMS.find((p) => p.id === pid)!;
              return (
                <div key={pid} className="space-y-1.5">
                  <div className="flex items-center gap-2 text-xs font-medium text-zinc-700">
                    <PlatformIcon platform={pid} className="h-3.5 w-3.5" />
                    <span>{meta.label}</span>
                    <span className="text-zinc-400 font-normal">
                      — {meta.linkBehavior}
                    </span>
                  </div>
                  <input
                    type="text"
                    value={platformCaptions[pid] || ''}
                    onChange={(e) =>
                      setPlatformCaptions((prev) => ({
                        ...prev,
                        [pid]: e.target.value,
                      }))
                    }
                    placeholder={`Leave blank to use master caption`}
                    className="w-full rounded-lg border border-zinc-200 px-3 py-1.5 text-xs focus:outline-none focus:border-zinc-400"
                  />
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column */}
        <div className="space-y-5">
          <div className="rounded-xl bg-white border border-zinc-200/90 p-5 space-y-3 shadow-2xs">
            <div className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
              Publish To
            </div>
            <div className="space-y-2">
              {ALL_PLATFORMS.map((p) => {
                const checked = platforms.includes(p.id);
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => togglePlatform(p.id)}
                    className={`w-full flex items-center justify-between p-3 rounded-lg border text-left transition-all cursor-pointer ${
                      checked
                        ? 'border-zinc-900 bg-zinc-50'
                        : 'border-zinc-200 hover:bg-zinc-50/60'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="h-7 w-7 rounded-md bg-white border border-zinc-200 flex items-center justify-center text-zinc-800">
                        <PlatformIcon platform={p.id} className="h-3.5 w-3.5" />
                      </span>
                      <div>
                        <div className="text-xs font-semibold text-zinc-900">
                          {p.label}
                        </div>
                        <div className="text-[11px] text-zinc-500 line-clamp-1">
                          {p.linkBehavior}
                        </div>
                      </div>
                    </div>
                    <span
                      className={`h-4 w-4 rounded flex items-center justify-center border ${
                        checked
                          ? 'bg-zinc-900 border-zinc-900 text-white'
                          : 'border-zinc-300 bg-white'
                      }`}
                    >
                      {checked && <Check className="h-3 w-3" strokeWidth={3} />}
                    </span>
                  </button>
                );
              })}
            </div>

            {platforms.includes('pinterest') && (
              <div className="pt-2">
                <label className="block text-[11px] font-medium text-zinc-600 mb-1">
                  Pinterest Board ID (optional)
                </label>
                <input
                  type="text"
                  value={pinterestBoardId}
                  onChange={(e) => setPinterestBoardId(e.target.value)}
                  placeholder="Uses default board if empty"
                  className="w-full rounded-lg border border-zinc-200 px-3 py-1.5 text-xs"
                />
              </div>
            )}
          </div>

          <div className="rounded-xl bg-white border border-zinc-200/90 p-5 space-y-4 shadow-2xs">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-zinc-400">
              <Calendar className="h-3.5 w-3.5" />
              Timing
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-600 mb-1.5">
                Schedule Date &amp; Time
              </label>
              <input
                type="datetime-local"
                value={scheduledAt}
                onChange={(e) => setScheduledAt(e.target.value)}
                className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-xs font-mono"
              />
            </div>

            <div className="space-y-2 pt-1">
              <button
                disabled={submitting}
                onClick={() => submit(false)}
                className="w-full py-2.5 px-4 rounded-lg border border-zinc-300 bg-white text-zinc-800 font-semibold text-xs hover:bg-zinc-50 disabled:opacity-50 cursor-pointer"
              >
                Schedule Post
              </button>
              <button
                disabled={submitting}
                onClick={() => submit(true)}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-zinc-900 text-white font-semibold text-xs hover:bg-zinc-800 disabled:opacity-50 cursor-pointer"
              >
                <Send className="h-3.5 w-3.5" />
                Publish Now
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
