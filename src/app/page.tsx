'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import {
  ArrowUpRight,
  CalendarClock,
  Check,
  Clock,
  Copy,
  Eye,
  Feather,
  MousePointerClick,
  Play,
  Send,
  Trash2,
} from 'lucide-react';
import { PlatformBadge, PlatformIcon } from '@/components/PlatformIcons';
import { ALL_PLATFORMS, Platform, PostRecord } from '@/lib/types';

interface AnalyticsSummary {
  totalPosts: number;
  publishedPosts: number;
  scheduledPosts: number;
  totalClicks: number;
  clicksByPlatform: Record<string, number>;
  clicksByPost: Record<string, number>;
  viewsByPlatform: Record<Platform, number>;
  posts: PostRecord[];
}

export default function DashboardPage() {
  const [data, setData] = useState<AnalyticsSummary | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [cronMsg, setCronMsg] = useState<string>('');
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);

  async function load() {
    const res = await fetch('/api/analytics', { cache: 'no-store' });
    if (res.ok) {
      setData(await res.json());
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handlePublishNow(id: string) {
    setBusyId(id);
    await fetch(`/api/posts/${id}`, { method: 'POST' });
    await load();
    setBusyId(null);
  }

  async function handleDelete(id: string) {
    setBusyId(id);
    await fetch(`/api/posts/${id}`, { method: 'DELETE' });
    await load();
    setBusyId(null);
  }

  async function handleRunDue() {
    setCronMsg('Checking scheduled queue...');
    const res = await fetch('/api/cron', { method: 'POST' });
    const json = await res.json();
    setCronMsg(`Processed ${json.processedCount} scheduled post(s).`);
    await load();
  }

  function copyLink(slug: string) {
    const url = `${window.location.origin}/go/${slug}?p=bio`;
    navigator.clipboard.writeText(url);
    setCopiedSlug(slug);
    setTimeout(() => setCopiedSlug(null), 1800);
  }

  const totalViews = data
    ? Object.values(data.viewsByPlatform).reduce((a, b) => a + b, 0)
    : 0;

  return (
    <div className="space-y-7">
      {/* Top Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-zinc-200/80 pb-5">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900">
            Overview
          </h1>
          <p className="text-sm text-zinc-500 mt-1">
            Manage scheduled content and track which channels send visitors to your site.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={handleRunDue}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-zinc-200 bg-white text-xs font-semibold text-zinc-700 hover:bg-zinc-50 hover:border-zinc-300 transition-colors cursor-pointer shadow-2xs"
          >
            <Play className="h-3.5 w-3.5 text-emerald-600" strokeWidth={2} />
            Run Due Queue
          </button>
          <Link
            href="/compose"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-zinc-900 text-white text-xs font-semibold hover:bg-zinc-800 transition-colors shadow-2xs"
          >
            <Feather className="h-3.5 w-3.5" strokeWidth={2} />
            Create Post
          </Link>
        </div>
      </div>

      {cronMsg && (
        <div className="rounded-lg bg-emerald-50 border border-emerald-200/80 px-4 py-2.5 text-xs font-medium text-emerald-800 flex items-center justify-between">
          <span>{cronMsg}</span>
          <button
            onClick={() => setCronMsg('')}
            className="text-emerald-700 hover:underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl bg-white border border-zinc-200/90 p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-zinc-500">
              Website Clicks
            </span>
            <span className="h-7 w-7 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
              <MousePointerClick className="h-3.5 w-3.5" strokeWidth={2} />
            </span>
          </div>
          <div className="text-3xl font-bold tracking-tight text-zinc-900 mt-3 tabular-nums">
            {data?.totalClicks ?? '—'}
          </div>
          <div className="text-[11px] text-zinc-500 mt-1">
            Tracked via <code className="text-zinc-700">/go/</code> redirects
          </div>
        </div>

        <div className="rounded-xl bg-white border border-zinc-200/90 p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-zinc-500">
              Total Views
            </span>
            <span className="h-7 w-7 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Eye className="h-3.5 w-3.5" strokeWidth={2} />
            </span>
          </div>
          <div className="text-3xl font-bold tracking-tight text-zinc-900 mt-3 tabular-nums">
            {totalViews.toLocaleString()}
          </div>
          <div className="text-[11px] text-zinc-500 mt-1">
            Combined channel reach
          </div>
        </div>

        <div className="rounded-xl bg-white border border-zinc-200/90 p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-zinc-500">
              Published
            </span>
            <span className="h-7 w-7 rounded-lg bg-zinc-100 text-zinc-700 flex items-center justify-center">
              <Check className="h-3.5 w-3.5" strokeWidth={2} />
            </span>
          </div>
          <div className="text-3xl font-bold tracking-tight text-zinc-900 mt-3 tabular-nums">
            {data?.publishedPosts ?? '—'}
          </div>
          <div className="text-[11px] text-zinc-500 mt-1">
            Out of {data?.totalPosts ?? 0} total posts
          </div>
        </div>

        <div className="rounded-xl bg-white border border-zinc-200/90 p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-zinc-500">
              Scheduled
            </span>
            <span className="h-7 w-7 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
              <CalendarClock className="h-3.5 w-3.5" strokeWidth={2} />
            </span>
          </div>
          <div className="text-3xl font-bold tracking-tight text-zinc-900 mt-3 tabular-nums">
            {data?.scheduledPosts ?? '—'}
          </div>
          <div className="text-[11px] text-zinc-500 mt-1">
            Waiting in queue
          </div>
        </div>
      </div>

      {/* Channel Click Strip */}
      <div className="rounded-xl bg-white border border-zinc-200/90 p-4 shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
            Clicks by Channel
          </span>
          <div className="flex flex-wrap items-center gap-4">
            {ALL_PLATFORMS.map((p) => (
              <div key={p.id} className="flex items-center gap-2 text-xs">
                <PlatformBadge platform={p.id} />
                <span className="font-semibold text-zinc-900 tabular-nums">
                  {data?.clicksByPlatform[p.id] ?? 0}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Posts List */}
      <div className="rounded-xl bg-white border border-zinc-200/90 overflow-hidden shadow-2xs">
        <div className="px-5 py-4 border-b border-zinc-100 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-zinc-900">
            Content Queue &amp; Recent Posts
          </h2>
          <Link
            href="/analytics"
            className="inline-flex items-center gap-1 text-xs font-medium text-zinc-600 hover:text-zinc-900"
          >
            Traffic Report <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="divide-y divide-zinc-100">
          {!data?.posts.length && (
            <div className="p-10 text-center text-sm text-zinc-500">
              No posts yet. Click <strong>Create Post</strong> to schedule your first update.
            </div>
          )}

          {data?.posts.map((post) => {
            const postClicks = data.clicksByPost[post.id] || 0;
            return (
              <div
                key={post.id}
                className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-zinc-50/70 transition-colors"
              >
                <div className="space-y-2 min-w-0">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-semibold text-sm text-zinc-900 truncate">
                      {post.title}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1.5 text-[11px] px-2 py-0.5 rounded-full font-medium ${
                        post.status === 'published'
                          ? 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/20'
                          : post.status === 'scheduled'
                          ? 'bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-600/20'
                          : post.status === 'failed'
                          ? 'bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-600/20'
                          : 'bg-zinc-100 text-zinc-700'
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          post.status === 'published'
                            ? 'bg-emerald-500'
                            : post.status === 'scheduled'
                            ? 'bg-amber-500'
                            : post.status === 'failed'
                            ? 'bg-rose-500'
                            : 'bg-zinc-400'
                        }`}
                      />
                      {post.status}
                    </span>
                  </div>

                  <p className="text-xs text-zinc-600 line-clamp-1 max-w-2xl">
                    {post.caption}
                  </p>

                  <div className="flex flex-wrap items-center gap-2 pt-0.5">
                    <div className="flex items-center gap-1.5">
                      {post.platforms.map((pid) => (
                        <span
                          key={pid}
                          title={pid}
                          className="h-6 w-6 rounded-md bg-zinc-100 text-zinc-700 flex items-center justify-center"
                        >
                          <PlatformIcon platform={pid} className="h-3.5 w-3.5" />
                        </span>
                      ))}
                    </div>

                    {post.destinationUrl && (
                      <button
                        onClick={() => copyLink(post.shortSlug)}
                        className="inline-flex items-center gap-1.5 text-[11px] font-mono text-zinc-600 bg-zinc-100 hover:bg-zinc-200/70 px-2 py-0.5 rounded cursor-pointer transition-colors"
                        title="Copy tracking link"
                      >
                        <span>/go/{post.shortSlug}</span>
                        {copiedSlug === post.shortSlug ? (
                          <Check className="h-3 w-3 text-emerald-600" />
                        ) : (
                          <Copy className="h-3 w-3 text-zinc-400" />
                        )}
                      </button>
                    )}

                    {post.destinationUrl && (
                      <span className="text-[11px] font-medium text-zinc-500 tabular-nums">
                        {postClicks} click{postClicks === 1 ? '' : 's'}
                      </span>
                    )}

                    {post.scheduledAt && (
                      <span className="inline-flex items-center gap-1 text-[11px] text-zinc-400 tabular-nums">
                        <Clock className="h-3 w-3" />
                        {new Date(post.scheduledAt).toLocaleString()}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {post.status !== 'published' && (
                    <button
                      disabled={busyId === post.id}
                      onClick={() => handlePublishNow(post.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-900 text-white text-xs font-medium hover:bg-zinc-800 disabled:opacity-50 cursor-pointer"
                    >
                      <Send className="h-3 w-3" />
                      Publish Now
                    </button>
                  )}
                  <button
                    disabled={busyId === post.id}
                    onClick={() => handleDelete(post.id)}
                    className="p-2 rounded-lg border border-zinc-200 text-zinc-400 hover:text-rose-600 hover:border-rose-200 hover:bg-rose-50/50 transition-colors cursor-pointer"
                    title="Delete post"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
