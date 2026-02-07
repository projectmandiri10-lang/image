import { Readable } from "node:stream";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { downloadObjectStream } from "@/lib/storage";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const url = new URL(request.url);
  const variant = (url.searchParams.get("variant") ?? "a4").toLowerCase();

  const item = await prisma.coloringPage.findFirst({
    where: { id, status: "READY" },
  });
  if (!item) {
    return NextResponse.json({ error: "not_found" }, { status: 404 });
  }

  const key =
    variant === "original"
      ? item.imageOriginalKey
      : item.imageA4Key ?? item.imageOriginalKey;

  const nodeStream = await downloadObjectStream(key);
  const webStream = Readable.toWeb(nodeStream) as ReadableStream;

  return new NextResponse(webStream, {
    headers: {
      "Content-Type": "image/jpeg",
      "Content-Disposition": `attachment; filename=\"coloring-page-${item.id}.jpg\"`,
      "Cache-Control": "private, max-age=0, must-revalidate",
    },
  });
}
