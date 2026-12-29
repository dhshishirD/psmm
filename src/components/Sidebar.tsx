'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  ArrowUpRight,
  BarChart2,
  CalendarDays,
  Compass,
  Feather,
  Layers,
  Link2,
  LogOut,
  SlidersHorizontal,
} from 'lucide-react';
import { PlatformIcon } from './PlatformIcons';
import { Platform } from '@/lib/types';

const PRIMARY_NAV = [
  { href: '/', label: 'Overview', icon: Layers },
  { href: '/compose', label: 'Compose', icon: Feather },
  { href: '/calendar', label: 'Calendar', icon: CalendarDays },
  { href: '/analytics', label: 'Traffic & Clicks', icon: BarChart2 },
];

const SECONDARY_NAV = [
  { href: '/links', label: 'Bio Links Page', icon: Link2 },
  { href: '/settings', label: 'Connections', icon: SlidersHorizontal },
];

const CHANNELS: Platform[] = ['facebook', 'instagram', 'youtube', 'tiktok', 'pinterest', 'linkedin'];

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();

  if (pathname === '/login') {
    return null;
  }

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
    router.refresh();
  }

  return (
    <aside className="w-64 shrink-0 border-r border-zinc-200/80 bg-white min-h-screen flex flex-col justify-between">
      <div>
        {/* Brand Header */}
        <div className="px-5 py-5 border-b border-zinc-100">
          <Link href="/" className="flex items-center gap-3 group">
            <div className="h-9 w-9 rounded-lg bg-zinc-900 text-white flex items-center justify-center shadow-sm group-hover:bg-zinc-800 transition-colors">
              <Compass className="h-4.5 w-4.5" strokeWidth={1.75} />
            </div>
            <div>
              <div className="font-semibold text-zinc-900 text-sm tracking-tight leading-none">
                HereWeGrow
              </div>
              <div className="text-[11px] text-zinc-500 mt-1">
                Social &amp; Traffic Desk
              </div>
            </div>
          </Link>
        </div>

        {/* Navigation */}
        <div className="p-3 space-y-6">
          <div>
            <div className="px-3 mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
              Publishing
            </div>
            <nav className="space-y-0.5">
              {PRIMARY_NAV.map((item) => {
                const Icon = item.icon;
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13.5px] font-medium transition-colors ${
                      active
                        ? 'bg-zinc-900 text-white shadow-xs'
                        : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" strokeWidth={1.75} />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </div>

          <div>
            <div className="px-3 mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
              Distribution
            </div>
            <nav className="space-y-0.5">
              {SECONDARY_NAV.map((item) => {
                const Icon = item.icon;
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13.5px] font-medium transition-colors ${
                      active
                        ? 'bg-zinc-900 text-white shadow-xs'
                        : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" strokeWidth={1.75} />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </div>
        </div>
      </div>

      {/* Footer Channels (extra bottom padding clears dev badge) */}
      <div className="p-4 pb-12 border-t border-zinc-100 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-medium text-zinc-500">Channels</span>
          <div className="flex items-center gap-3">
            <Link
              href="/links"
              target="_blank"
              className="inline-flex items-center gap-1 text-[11px] font-medium text-zinc-700 hover:text-zinc-900"
            >
              /links <ArrowUpRight className="h-3 w-3" />
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              title="Sign out"
              className="inline-flex items-center gap-1 text-[11px] font-medium text-zinc-400 hover:text-zinc-800 cursor-pointer"
            >
              <LogOut className="h-3 w-3" />
            </button>
          </div>
        </div>
        <div className="flex items-center gap-2 text-zinc-500">
          {CHANNELS.map((c) => (
            <span
              key={c}
              title={c}
              className="h-7 w-7 rounded-md bg-zinc-100 flex items-center justify-center hover:text-zinc-900 transition-colors"
            >
              <PlatformIcon platform={c} className="h-3.5 w-3.5" />
            </span>
          ))}
        </div>
      </div>
    </aside>
  );
}
