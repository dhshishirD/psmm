import { NextRequest, NextResponse } from 'next/server';
import {
  getAdminPassword,
  SESSION_COOKIE_NAME,
  verifySessionToken,
} from '@/lib/auth';

const PUBLIC_PATHS = [
  '/login',
  '/links',
  '/privacy',
  '/terms',
  '/data-deletion',
];

const PUBLIC_PREFIXES = [
  '/go/',
  '/media/',
  '/api/auth/',
  '/api/cron',
  '/_next/',
  '/favicon.ico',
];

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  if (
    PUBLIC_PATHS.includes(pathname) ||
    PUBLIC_PREFIXES.some((prefix) => pathname.startsWith(prefix))
  ) {
    return NextResponse.next();
  }

  const secret = getAdminPassword();
  if (!secret) {
    return NextResponse.next();
  }

  const token = req.cookies.get(SESSION_COOKIE_NAME)?.value;
  const valid = await verifySessionToken(token, secret);
  if (valid) {
    return NextResponse.next();
  }

  if (pathname.startsWith('/api/')) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const loginUrl = new URL('/login', req.url);
  loginUrl.searchParams.set('next', pathname);
  return NextResponse.redirect(loginUrl);
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
