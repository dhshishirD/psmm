'use client';

import { useEffect, useState } from 'react';
import { BarChart2, ExternalLink, Link2, MousePointerClick } from 'lucide-react';
import { PlatformIcon } from '@/components/PlatformIcons';
import { ALL_PLATFORMS, ClickEvent, Platform, PostRecord } from '@/lib/types';

interface AnalyticsPayload {
  totalClicks: number;
  clicksByPlatform: Record<string, number>;
  clicksByPost: Record<string, number>;
  viewsByPlatform: Record<Platform, number>;
  recentClicks: ClickEvent[];
  posts: PostRecord[];
}

export default function AnalyticsPage() {
  const [data, setData] = useState<AnalyticsPayload | null>(null);

  useEffect(() => {
    fetch('/api/analytics', { cache: 'no-store' })
      .then((r) => r.json())
      .then(setData);
  }, []);

  if (!data) {
    return <div className="text-sm text-zinc-500">Loading analytics...</div>;
  }

  const maxClicks = Math.max(
    1,
    ...Object.values(data.clicksByPlatform).map((n) => n || 0)
  );

  return (
    <div className="space-y-6">
      <div className="border-b border-zinc-200/80 pb-5">
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900">
          Traffic &amp; Clicks
        </h1>
        <p className="text-sm text-zinc-500 mt-1">
          Measure which social channels and posts drive visitors to your website.
        </p>
      </div>

      {/* Clicks by Platform */}
      <div className="rounded-xl bg-white border border-zinc-200/90 p-5 space-y-4 shadow-2xs">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-zinc-900 flex items-center gap-2">
            <BarChart2 className="h-4 w-4 text-zinc-500" />
            Website Clicks by Channel
          </h2>
          <span className="text-xs font-mono text-zinc-500 tabular-nums">
            {data.totalClicks} total
          </span>
        </div>

        <div className="space-y-3.5">
          {ALL_PLATFORMS.map((p) => {
            const count = data.clicksByPlatform[p.id] || 0;
            const pct = Math.round((count / maxClicks) * 100);
            return (
              <div key={p.id} className="space-y-1.5">
                <div className="flex justify-between items-center text-xs">
                  <span className="inline-flex items-center gap-2 font-medium text-zinc-700">
                    <PlatformIcon platform={p.id} className="h-3.5 w-3.5" />
                    {p.label}
                  </span>
                  <span className="text-zinc-900 font-semibold tabular-nums">
                    {count}
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-zinc-100 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-zinc-900 transition-all"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}

          <div className="space-y-1.5">
            <div className="flex justify-between items-center text-xs">
              <span className="inline-flex items-center gap-2 font-medium text-zinc-700">
                <Link2 className="h-3.5 w-3.5 text-emerald-600" />
                Link-in-Bio (/links)
              </span>
              <span className="text-zinc-900 font-semibold tabular-nums">
                {data.clicksByPlatform.bio || 0}
              </span>
            </div>
            <div className="h-2 w-full rounded-full bg-zinc-100 overflow-hidden">
              <div
                className="h-full rounded-full bg-emerald-600 transition-all"
                style={{
                  width: `${Math.round(((data.clicksByPlatform.bio || 0) / maxClicks) * 100)}%`,
                }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Post-by-Post Traffic */}
      <div className="rounded-xl bg-white border border-zinc-200/90 overflow-hidden shadow-2xs">
        <div className="px-5 py-4 border-b border-zinc-100 text-sm font-semibold text-zinc-900">
          Post Performance &amp; Website Clicks
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-zinc-50/80 text-zinc-500 text-[11px] uppercase tracking-wider">
              <tr>
                <th className="px-5 py-3 font-semibold">Post</th>
                <th className="px-5 py-3 font-semibold">Short Link</th>
                <th className="px-5 py-3 font-semibold">Views</th>
                <th className="px-5 py-3 font-semibold">Website Clicks</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 text-xs">
              {data.posts.map((post) => {
                const views = Object.values(post.metrics || {}).reduce(
                  (sum, m) => sum + (m?.views || 0),
                  0
                );
                const clicks = data.clicksByPost[post.id] || 0;
                return (
                  <tr key={post.id} className="hover:bg-zinc-50/60">
                    <td className="px-5 py-3.5 font-medium text-zinc-900">
                      {post.title}
                    </td>
                    <td className="px-5 py-3.5 font-mono">
                      {post.destinationUrl ? (
                        <a
                          href={`/go/${post.shortSlug}?p=bio`}
                          target="_blank"
                          className="inline-flex items-center gap-1 text-zinc-700 hover:text-zinc-900 hover:underline"
                        >
                          /go/{post.shortSlug}
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      ) : (
                        <span className="text-zinc-400">—</span>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-zinc-600 tabular-nums">
                      {views.toLocaleString()}
                    </td>
                    <td className="px-5 py-3.5 font-semibold text-zinc-900 tabular-nums">
                      {clicks}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Recent Click Log */}
      <div className="rounded-xl bg-white border border-zinc-200/90 overflow-hidden shadow-2xs">
        <div className="px-5 py-4 border-b border-zinc-100 text-sm font-semibold text-zinc-900 flex items-center gap-2">
          <MousePointerClick className="h-4 w-4 text-zinc-500" />
          Recent Visitor Clicks
        </div>
        <div className="divide-y divide-zinc-100 text-xs">
          {data.recentClicks.length === 0 && (
            <div className="p-5 text-zinc-500">No clicks recorded yet.</div>
          )}
          {data.recentClicks.map((c) => (
            <div
              key={c.id}
              className="px-5 py-3 flex flex-wrap items-center justify-between gap-2"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="text-[11px] font-semibold uppercase px-2 py-0.5 rounded bg-zinc-100 text-zinc-700">
                  {c.platform}
                </span>
                <span className="text-zinc-700 font-mono truncate">
                  {c.destinationUrl}
                </span>
              </div>
              <span className="text-[11px] text-zinc-400 tabular-nums">
                {new Date(c.createdAt).toLocaleString()}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
