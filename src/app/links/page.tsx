'use client';

import { useEffect, useState } from 'react';
import { ExternalLink, Link2, Plus, Trash2 } from 'lucide-react';
import { BioLink } from '@/lib/types';

export default function BioLinksPage() {
  const [bioTitle, setBioTitle] = useState('HereWeGrow Links');
  const [bioSubtitle, setBioSubtitle] = useState('');
  const [links, setLinks] = useState<BioLink[]>([]);
  const [title, setTitle] = useState('');
  const [url, setUrl] = useState('');

  async function load() {
    const res = await fetch('/api/links', { cache: 'no-store' });
    if (res.ok) {
      const json = await res.json();
      setBioTitle(json.bioTitle);
      setBioSubtitle(json.bioSubtitle);
      setLinks(json.links || []);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function addLink(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || !url.trim()) return;
    await fetch('/api/links', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, url }),
    });
    setTitle('');
    setUrl('');
    await load();
  }

  async function removeLink(id: string) {
    await fetch(`/api/links?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
    await load();
  }

  return (
    <div className="space-y-6">
      <div className="border-b border-zinc-200/80 pb-5">
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900">
          Bio Links Page
        </h1>
        <p className="text-sm text-zinc-500 mt-1">
          Put <code className="text-zinc-800">/links</code> in your Instagram &amp; TikTok bio to route visitors with UTM tracking.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 items-start">
        {/* Left Manager */}
        <div className="lg:col-span-3 space-y-5">
          <form
            onSubmit={addLink}
            className="rounded-xl bg-white border border-zinc-200/90 p-5 space-y-3 shadow-2xs"
          >
            <div className="text-sm font-semibold text-zinc-900 flex items-center gap-2">
              <Plus className="h-4 w-4 text-zinc-500" />
              Add Custom Link
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Button label (e.g., Free CV Audit)"
                className="rounded-lg border border-zinc-200 px-3 py-2 text-sm focus:outline-none focus:border-zinc-400"
              />
              <input
                type="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://yoursite.com/free-audit"
                className="rounded-lg border border-zinc-200 px-3 py-2 text-sm focus:outline-none focus:border-zinc-400"
              />
            </div>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-zinc-900 text-white text-xs font-semibold hover:bg-zinc-800 cursor-pointer"
            >
              Add to Bio Page
            </button>
          </form>

          <div className="rounded-xl bg-white border border-zinc-200/90 divide-y divide-zinc-100 shadow-2xs">
            <div className="px-5 py-3.5 text-xs font-semibold uppercase tracking-wider text-zinc-400">
              Active Bio Links ({links.length})
            </div>
            {links.map((item) => (
              <div
                key={item.id}
                className="px-5 py-3.5 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="text-sm font-medium text-zinc-900 truncate">
                    {item.title}
                  </div>
                  <div className="text-xs font-mono text-zinc-500 truncate">
                    /go/{item.slug}?p=bio → {item.url}
                  </div>
                </div>
                <button
                  onClick={() => removeLink(item.id)}
                  className="p-2 rounded-lg border border-zinc-200 text-zinc-400 hover:text-rose-600 hover:border-rose-200 cursor-pointer"
                  title="Remove link"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Right Mobile Preview */}
        <div className="lg:col-span-2 flex justify-center">
          <div className="w-full max-w-xs rounded-[2rem] bg-zinc-950 text-white p-6 shadow-xl border-4 border-zinc-800 space-y-5">
            <div className="text-center space-y-1.5 pt-2">
              <div className="h-12 w-12 rounded-full bg-white text-zinc-900 mx-auto flex items-center justify-center">
                <Link2 className="h-5 w-5" />
              </div>
              <h2 className="text-base font-bold pt-1">{bioTitle}</h2>
              <p className="text-xs text-zinc-400">{bioSubtitle}</p>
            </div>

            <div className="space-y-2.5 pb-4">
              {links.map((item) => (
                <a
                  key={item.id}
                  href={`/go/${item.slug}?p=bio`}
                  target="_blank"
                  className="flex items-center justify-between px-4 py-3 rounded-xl bg-white/10 hover:bg-white/20 transition-colors text-xs font-medium"
                >
                  <span className="truncate">{item.title}</span>
                  <ExternalLink className="h-3.5 w-3.5 shrink-0 text-zinc-400" />
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
