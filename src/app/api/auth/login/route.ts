import { NextRequest, NextResponse } from 'next/server';
import {
  createSessionToken,
  getAdminPassword,
  SESSION_COOKIE_NAME,
} from '@/lib/auth';

export async function POST(req: NextRequest) {
  const body = (await req.json().catch(() => ({}))) as { password?: string };
  const expected = getAdminPassword();

  if (!expected) {
    return NextResponse.json({ ok: true });
  }

  if (!body.password || body.password !== expected) {
    return NextResponse.json(
      { error: 'Invalid passcode' },
      { status: 401 }
    );
  }

  const token = await createSessionToken(expected);
  const res = NextResponse.json({ ok: true });
  res.cookies.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 30 * 24 * 60 * 60,
  });
  return res;
}
