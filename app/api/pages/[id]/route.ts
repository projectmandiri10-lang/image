import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { parseHashtags, parseKeywords } from "@/lib/fields";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const item = await prisma.coloringPage.findUnique({ where: { id } });
  if (!item) return NextResponse.json({ error: "not_found" }, { status: 404 });
  return NextResponse.json({ item });
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const body = (await request.json().catch(() => null)) as
    | {
        title?: unknown;
        description?: unknown;
        hashtags?: unknown;
        keywords?: unknown;
        pinterestPinUrl?: unknown;
        pinnedAt?: unknown;
      }
    | null;

  const data: Record<string, unknown> = {};

  if (typeof body?.title === "string") data.title = body.title.trim();
  if (typeof body?.description === "string")
    data.description = body.description.trim();

  if (typeof body?.hashtags === "string")
    data.hashtags = parseHashtags(body.hashtags);
  if (typeof body?.keywords === "string")
    data.keywords = parseKeywords(body.keywords);

  if (typeof body?.pinterestPinUrl === "string") {
    const v = body.pinterestPinUrl.trim();
    data.pinterestPinUrl = v || null;
  }

  if (typeof body?.pinnedAt === "string") {
    const v = body.pinnedAt.trim();
    data.pinnedAt = v ? new Date(v) : null;
  }

  const item = await prisma.coloringPage.update({
    where: { id },
    data,
  });

  return NextResponse.json({ item });
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const item = await prisma.coloringPage.update({
    where: { id },
    data: { status: "DELETED" },
  });
  return NextResponse.json({ ok: true, item });
}
