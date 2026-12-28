'use client';

import { useEffect, useState } from 'react';
import { CheckCircle2, Save, Webhook } from 'lucide-react';
import { PlatformIcon } from '@/components/PlatformIcons';
import { AppSettings } from '@/lib/types';

export default function SettingsPage() {
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [saved, setSaved] = useState(false);
  const [boards, setBoards] = useState<{ id: string; name: string }[]>([]);
  const [boardMsg, setBoardMsg] = useState('');
  const [loadingBoards, setLoadingBoards] = useState(false);

  useEffect(() => {
    fetch('/api/settings', { cache: 'no-store' })
      .then((r) => r.json())
      .then((j) => setSettings(j.settings));
  }, []);

  async function fetchPinterestBoards() {
    if (!settings) return;
    setLoadingBoards(true);
    setBoardMsg('');
    try {
      const res = await fetch('/api/pinterest/boards', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: settings.pinterestAccessToken }),
      });
      const json = await res.json();
      if (!res.ok) {
        setBoardMsg(json.error || 'Could not load Pinterest boards.');
        setBoards([]);
      } else {
        setBoards(json.boards || []);
        setBoardMsg(
          json.note ||
            `Connected (${json.environment}): found ${(json.boards || []).length} board(s). Click one to set as Default Board ID.`
        );
      }
    } catch {
      setBoardMsg('Network error loading boards.');
    } finally {
      setLoadingBoards(false);
    }
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!settings) return;
    setSaved(false);
    const res = await fetch('/api/settings', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(settings),
    });
    if (res.ok) {
      setSaved(true);
    }
  }

  if (!settings) {
    return <div className="text-sm text-zinc-500">Loading settings...</div>;
  }

  function field(label: string, key: keyof AppSettings, placeholder = '', secret = false) {
    return (
      <div>
        <label className="block text-xs font-medium text-zinc-600 mb-1">
          {label}
        </label>
        <input
          type={secret ? 'password' : 'text'}
          value={settings?.[key] || ''}
          onChange={(e) =>
            setSettings((prev) => (prev ? { ...prev, [key]: e.target.value } : prev))
          }
          placeholder={placeholder}
          className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-xs font-mono focus:outline-none focus:border-zinc-400"
        />
      </div>
    );
  }

  function StatusPill({ connected }: { connected: boolean }) {
    return (
      <span
        className={`text-[11px] font-medium px-2 py-0.5 rounded-full ${
          connected
            ? 'bg-emerald-50 text-emerald-700'
            : 'bg-zinc-100 text-zinc-500'
        }`}
      >
        {connected ? 'Configured' : 'Simulation Mode'}
      </span>
    );
  }

  return (
    <form onSubmit={handleSave} className="max-w-3xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-zinc-200/80 pb-5">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900">
            Connections &amp; Automation
          </h1>
          <p className="text-sm text-zinc-500 mt-1">
            Add direct API credentials or connect an n8n webhook. Unconfigured channels run in safe Simulation Mode.
          </p>
        </div>
        <button
          type="submit"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-zinc-900 text-white text-xs font-semibold hover:bg-zinc-800 cursor-pointer"
        >
          <Save className="h-3.5 w-3.5" />
          Save Settings
        </button>
      </div>

      {saved && (
        <div className="rounded-lg bg-emerald-50 border border-emerald-200 px-4 py-2.5 text-xs font-medium text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4" />
          Settings saved.
        </div>
      )}

      <div className="rounded-xl bg-white border border-zinc-200/90 p-5 space-y-4 shadow-2xs">
        <h2 className="font-semibold text-zinc-900 text-sm">General &amp; Bio Page</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {field('Public App URL (for tracking links)', 'appUrl', 'https://smm.yourdomain.com')}
          {field('Bio Page Title', 'bioTitle', 'HereWeGrow Links')}
        </div>
        {field('Bio Page Subtitle', 'bioSubtitle', 'Career guides, CV services & latest updates')}
      </div>

      <div className="rounded-xl bg-white border border-zinc-200/90 p-5 space-y-3 shadow-2xs">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold text-zinc-900 text-sm flex items-center gap-2">
            <Webhook className="h-4 w-4 text-zinc-600" />
            Make.com / n8n Automation Bridge
          </h2>
          <StatusPill connected={Boolean(settings.n8nWebhookUrl)} />
        </div>
        <p className="text-xs text-zinc-500">
          Channels without direct API tokens below route through this webhook (e.g., Facebook, YouTube, LinkedIn via Make.com). Adding a direct token below overrides the webhook for that channel.
        </p>
        {field('Make.com / n8n Publish Webhook URL', 'n8nWebhookUrl', 'https://hook.us2.make.com/...')}
      </div>

      <div className="rounded-xl bg-white border border-zinc-200/90 p-5 space-y-4 shadow-2xs">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold text-zinc-900 text-sm flex items-center gap-2">
            <PlatformIcon platform="facebook" className="h-4 w-4 text-[#1877F2]" />
            <PlatformIcon platform="instagram" className="h-4 w-4 text-[#E4405F]" />
            Meta (Facebook Page &amp; Instagram Business)
          </h2>
          <StatusPill connected={Boolean(settings.metaAccessToken)} />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {field('Facebook Page ID', 'metaPageId')}
          {field('Instagram Business User ID', 'metaIgUserId')}
        </div>
        {field('Meta Graph Access Token', 'metaAccessToken', '', true)}
      </div>

      <div className="rounded-xl bg-white border border-zinc-200/90 p-5 space-y-4 shadow-2xs">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold text-zinc-900 text-sm flex items-center gap-2">
            <PlatformIcon platform="pinterest" className="h-4 w-4 text-[#E60023]" />
            Pinterest API v5
          </h2>
          <StatusPill connected={Boolean(settings.pinterestAccessToken)} />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {field('Default Board ID', 'pinterestDefaultBoardId')}
          {field('Pinterest Access Token', 'pinterestAccessToken', 'pina_...', true)}
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={loadingBoards}
            onClick={fetchPinterestBoards}
            className="px-3 py-1.5 rounded-lg border border-zinc-200 bg-zinc-50 hover:bg-zinc-100 text-xs font-medium text-zinc-800 cursor-pointer disabled:opacity-50"
          >
            {loadingBoards ? 'Checking token...' : 'Verify Token & Load Boards'}
          </button>
          {boardMsg && (
            <span className="text-xs text-zinc-600">{boardMsg}</span>
          )}
        </div>
        {boards.length > 0 && (
          <div className="flex flex-wrap gap-2 pt-1">
            {boards.map((b) => (
              <button
                key={b.id}
                type="button"
                onClick={() =>
                  setSettings((prev) =>
                    prev ? { ...prev, pinterestDefaultBoardId: b.id } : prev
                  )
                }
                className={`px-2.5 py-1 rounded-md border text-xs cursor-pointer transition-colors ${
                  settings.pinterestDefaultBoardId === b.id
                    ? 'border-zinc-900 bg-zinc-900 text-white'
                    : 'border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50'
                }`}
              >
                {b.name} ({b.id})
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="rounded-xl bg-white border border-zinc-200/90 p-5 space-y-4 shadow-2xs">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold text-zinc-900 text-sm flex items-center gap-2">
            <PlatformIcon platform="tiktok" className="h-4 w-4 text-zinc-900" />
            <PlatformIcon platform="youtube" className="h-4 w-4 text-[#FF0000]" />
            TikTok &amp; YouTube
          </h2>
          <StatusPill
            connected={Boolean(settings.tiktokAccessToken || settings.youtubeRefreshToken)}
          />
        </div>
        {field('TikTok Access Token', 'tiktokAccessToken', '', true)}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {field('YouTube Client ID', 'youtubeClientId')}
          {field('YouTube Client Secret', 'youtubeClientSecret', '', true)}
          {field('YouTube Refresh Token', 'youtubeRefreshToken', '', true)}
        </div>
      </div>
    </form>
  );
}
