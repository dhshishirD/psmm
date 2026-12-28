'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { CalendarDays, Clock, Feather, Send } from 'lucide-react';
import { PlatformIcon } from '@/components/PlatformIcons';
import { PostRecord } from '@/lib/types';

export default function CalendarPage() {
  const [posts, setPosts] = useState<PostRecord[]>([]);
  const [busyId, setBusyId] = useState<string | null>(null);

  async function load() {
    const res = await fetch('/api/posts', { cache: 'no-store' });
    if (res.ok) {
      const json = await res.json();
      setPosts(json.posts || []);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function publishNow(id: string) {
    setBusyId(id);
    await fetch(`/api/posts/${id}`, { method: 'POST' });
    await load();
    setBusyId(null);
  }

  const grouped = posts.reduce<Record<string, PostRecord[]>>((acc, post) => {
    const day = post.scheduledAt
      ? new Date(post.scheduledAt).toLocaleDateString(undefined, {
          weekday: 'short',
          year: 'numeric',
          month: 'short',
          day: 'numeric',
        })
      : 'Unscheduled Drafts';
    acc[day] = acc[day] || [];
    acc[day].push(post);
    return acc;
  }, {});

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-zinc-200/80 pb-5">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900">
            Content Calendar
          </h1>
          <p className="text-sm text-zinc-500 mt-1">
            Scheduled and published posts organized by date.
          </p>
        </div>
        <Link
          href="/compose"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-zinc-900 text-white text-xs font-semibold hover:bg-zinc-800"
        >
          <Feather className="h-3.5 w-3.5" />
          Schedule Post
        </Link>
      </div>

      <div className="space-y-4">
        {Object.entries(grouped).map(([day, items]) => (
          <div
            key={day}
            className="rounded-xl bg-white border border-zinc-200/90 overflow-hidden shadow-2xs"
          >
            <div className="px-5 py-3 bg-zinc-50/80 border-b border-zinc-100 flex items-center gap-2 text-xs font-semibold text-zinc-700">
              <CalendarDays className="h-4 w-4 text-zinc-500" />
              <span>{day}</span>
              <span className="ml-auto text-[11px] font-mono text-zinc-400">
                {items.length} item{items.length === 1 ? '' : 's'}
              </span>
            </div>
            <div className="divide-y divide-zinc-100">
              {items.map((post) => (
                <div
                  key={post.id}
                  className="p-4 flex flex-wrap items-center justify-between gap-4 hover:bg-zinc-50/60"
                >
                  <div className="flex items-start gap-4">
                    <div className="text-xs font-mono text-zinc-500 pt-0.5 w-16 shrink-0 tabular-nums flex items-center gap-1">
                      <Clock className="h-3 w-3 text-zinc-400" />
                      {post.scheduledAt
                        ? new Date(post.scheduledAt).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })
                        : '—'}
                    </div>
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-sm text-zinc-900">
                          {post.title}
                        </span>
                        <span
                          className={`text-[11px] px-2 py-0.5 rounded-full font-medium ${
                            post.status === 'published'
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-amber-50 text-amber-700'
                          }`}
                        >
                          {post.status}
                        </span>
                      </div>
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
                    </div>
                  </div>

                  {post.status !== 'published' && (
                    <button
                      disabled={busyId === post.id}
                      onClick={() => publishNow(post.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-900 text-white text-xs font-medium hover:bg-zinc-800 cursor-pointer"
                    >
                      <Send className="h-3 w-3" />
                      Publish Now
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
