import { NextRequest, NextResponse } from 'next/server';
import { getSettings, saveSettings } from '@/lib/db';
import { AppSettings } from '@/lib/types';

export async function GET() {
  const settings = await getSettings();
  return NextResponse.json({ settings });
}

export async function PUT(req: NextRequest) {
  const body = (await req.json()) as Partial<AppSettings>;
  const settings = await saveSettings(body);
  return NextResponse.json({ settings });
}
