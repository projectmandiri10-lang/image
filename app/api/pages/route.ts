import { NextResponse } from "next/server";
import { nanoid } from "nanoid";
import { prisma } from "@/lib/prisma";
import { parseHashtags, parseKeywords } from "@/lib/fields";
import { makeJpegVariants } from "@/lib/images";
import { uploadJpegObject } from "@/lib/storage";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function toStr(value: FormDataEntryValue | null): string {
  return typeof value === "string" ? value : "";
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const q = (url.searchParams.get("q") ?? "").trim();
  const statusParam = (url.searchParams.get("status") ?? "READY").toUpperCase();
  const status: "READY" | "DELETED" =
    statusParam === "DELETED" ? "DELETED" : "READY";

  const page = Math.max(1, Number(url.searchParams.get("page") ?? "1") || 1);
  const pageSize = Math.min(
    60,
    Math.max(1, Number(url.searchParams.get("pageSize") ?? "24") || 24),
  );

  const where = {
    status,
    ...(q
      ? {
          OR: [
            { title: { contains: q, mode: "insensitive" as const } },
            { description: { contains: q, mode: "insensitive" as const } },
          ],
        }
      : {}),
  };

  const skip = (page - 1) * pageSize;
  const [items, total] = await prisma.$transaction([
    prisma.coloringPage.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: pageSize,
      skip,
    }),
    prisma.coloringPage.count({ where }),
  ]);

  return NextResponse.json({ items, total, page, pageSize });
}

export async function POST(request: Request) {
  const formData = await request.formData();

  const title = toStr(formData.get("title")).trim();
  const description = toStr(formData.get("description")).trim();
  const hashtags = parseHashtags(toStr(formData.get("hashtags")));
  const keywords = parseKeywords(toStr(formData.get("keywords")));

  const sourceRaw = toStr(formData.get("source")).toUpperCase();
  const source = sourceRaw === "LOCAL_AI" ? "LOCAL_AI" : "MANUAL";

  const theme = toStr(formData.get("theme")).trim() || null;
  const difficultyRaw = toStr(formData.get("difficulty")).toUpperCase();
  const difficulty =
    difficultyRaw === "PAUD" || difficultyRaw === "ADVANCED"
      ? difficultyRaw
      : null;

  const prompt = toStr(formData.get("prompt")).trim() || null;
  const negativePrompt = toStr(formData.get("negativePrompt")).trim() || null;

  if (!title) {
    return NextResponse.json({ error: "title_required" }, { status: 400 });
  }
  if (!description) {
    return NextResponse.json(
      { error: "description_required" },
      { status: 400 },
    );
  }

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "file_required" }, { status: 400 });
  }

  if (file.size > 15 * 1024 * 1024) {
    return NextResponse.json({ error: "file_too_large" }, { status: 400 });
  }

  const inputBuffer = Buffer.from(await file.arrayBuffer());
  const { originalJpeg, thumbJpeg, a4Jpeg, width, height } =
    await makeJpegVariants(inputBuffer, {
      a4: { allowUpscale: source === "LOCAL_AI" },
    });

  const id = nanoid(12);
  const folder = `coloring-pages/${id}`;
  const originalKey = `${folder}/original.jpg`;
  const thumbKey = `${folder}/thumb.jpg`;
  const a4Key = `${folder}/a4.jpg`;

  const [original, thumb, a4] = await Promise.all([
    uploadJpegObject({ key: originalKey, body: originalJpeg }),
    uploadJpegObject({ key: thumbKey, body: thumbJpeg }),
    uploadJpegObject({ key: a4Key, body: a4Jpeg }),
  ]);

  const item = await prisma.coloringPage.create({
    data: {
      id,
      source,
      status: "READY",
      title,
      description,
      hashtags,
      keywords,
      theme,
      difficulty,
      prompt,
      negativePrompt,
      imageOriginalKey: original.key,
      imageThumbKey: thumb.key,
      imageA4Key: a4.key,
      imageOriginalUrl: original.url,
      imageThumbUrl: thumb.url,
      imageA4Url: a4.url,
      width,
      height,
    },
  });

  return NextResponse.json({ item }, { status: 201 });
}
