import { NextRequest, NextResponse } from 'next/server';
import { readDb, writeDb } from '@/lib/db';
import { slugify } from '@/lib/utm';

export async function GET() {
  const db = readDb();
  return NextResponse.json({
    bioTitle: db.settings.bioTitle,
    bioSubtitle: db.settings.bioSubtitle,
    links: db.bioLinks,
  });
}

export async function POST(req: NextRequest) {
  const body = (await req.json()) as { title?: string; url?: string };
  if (!body.title?.trim() || !body.url?.trim()) {
    return NextResponse.json(
      { error: 'Title and URL are required' },
      { status: 400 }
    );
  }
  const db = readDb();
  const link = {
    id: `bio_${Date.now()}`,
    title: body.title.trim(),
    url: body.url.trim(),
    slug: slugify(body.title),
    active: true,
    createdAt: new Date().toISOString(),
  };
  db.bioLinks.unshift(link);
  writeDb(db);
  return NextResponse.json({ link }, { status: 201 });
}

export async function DELETE(req: NextRequest) {
  const id = req.nextUrl.searchParams.get('id');
  if (!id) {
    return NextResponse.json({ error: 'id is required' }, { status: 400 });
  }
  const db = readDb();
  db.bioLinks = db.bioLinks.filter((l) => l.id !== id);
  writeDb(db);
  return NextResponse.json({ ok: true });
}
