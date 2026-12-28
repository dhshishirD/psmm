import { NextRequest, NextResponse } from 'next/server';
import { getSettings } from '@/lib/db';

interface PinterestBoard {
  id: string;
  name: string;
  privacy?: string;
}

async function fetchBoardsFrom(baseUrl: string, token: string) {
  const res = await fetch(`${baseUrl}/v5/boards?page_size=50`, {
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
  });
  const data = (await res.json().catch(() => ({}))) as {
    items?: PinterestBoard[];
    message?: string;
  };
  return { ok: res.ok, status: res.status, items: data.items || [], message: data.message };
}

export async function POST(req: NextRequest) {
  const body = (await req.json().catch(() => ({}))) as { token?: string };
  const settings = await getSettings();
  const token = body.token?.trim() || settings.pinterestAccessToken;

  if (!token) {
    return NextResponse.json(
      { error: 'Enter your Pinterest Access Token first.' },
      { status: 400 }
    );
  }

  const prod = await fetchBoardsFrom('https://api.pinterest.com', token);
  if (prod.ok) {
    return NextResponse.json({
      environment: 'production',
      boards: prod.items,
    });
  }

  const sandbox = await fetchBoardsFrom('https://api-sandbox.pinterest.com', token);
  if (sandbox.ok) {
    return NextResponse.json({
      environment: 'sandbox',
      boards: sandbox.items,
      note: 'This is a Pinterest Trial/Sandbox token (api-sandbox.pinterest.com). Live public Pins require Standard access.',
    });
  }

  return NextResponse.json(
    {
      error:
        prod.message ||
        `Pinterest rejected this token (${prod.status}). Make sure you generated an OAuth Access Token (starts with pina_...) rather than pasting the App Secret.`,
    },
    { status: 400 }
  );
}
