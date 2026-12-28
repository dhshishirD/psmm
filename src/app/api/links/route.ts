import { NextRequest, NextResponse } from 'next/server';
import { deleteBioLinkById, getBioLinks, getSettings, insertBioLink } from '@/lib/db';
import { slugify } from '@/lib/utm';

export async function GET() {
  const [settings, links] = await Promise.all([getSettings(), getBioLinks()]);
  return NextResponse.json({
    bioTitle: settings.bioTitle,
    bioSubtitle: settings.bioSubtitle,
    links,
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
  const link = {
    id: `bio_${Date.now()}`,
    title: body.title.trim(),
    url: body.url.trim(),
    slug: slugify(body.title),
    active: true,
    createdAt: new Date().toISOString(),
  };
  await insertBioLink(link);
  return NextResponse.json({ link }, { status: 201 });
}

export async function DELETE(req: NextRequest) {
  const id = req.nextUrl.searchParams.get('id');
  if (!id) {
    return NextResponse.json({ error: 'id is required' }, { status: 400 });
  }
  await deleteBioLinkById(id);
  return NextResponse.json({ ok: true });
}
