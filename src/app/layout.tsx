import type { Metadata } from 'next';
import { JetBrains_Mono, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
import { Sidebar } from '@/components/Sidebar';

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'HWG Social Hub — Content & Traffic Manager',
  description:
    'Schedule posts across Facebook, Instagram, YouTube, TikTok & Pinterest and track website visitors.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${plusJakarta.variable} ${jetbrainsMono.variable}`}>
      <body className="min-h-screen bg-[#f7f7f5] text-zinc-900 flex">
        <Sidebar />
        <main className="flex-1 min-w-0 px-6 py-7 md:px-10 md:py-8 max-w-6xl">
          {children}
        </main>
      </body>
    </html>
  );
}
