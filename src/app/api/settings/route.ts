import { NextRequest, NextResponse } from 'next/server';
import { readDb, writeDb } from '@/lib/db';
import { AppSettings } from '@/lib/types';

export async function GET() {
  const db = readDb();
  return NextResponse.json({ settings: db.settings });
}

export async function PUT(req: NextRequest) {
  const body = (await req.json()) as Partial<AppSettings>;
  const db = readDb();
  db.settings = {
    ...db.settings,
    ...body,
  };
  writeDb(db);
  return NextResponse.json({ settings: db.settings });
}
