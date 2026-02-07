import OpenAI from "openai";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getGeneratorEnv } from "@/lib/env";
import { findBlockedTerm } from "@/lib/blocklist";
import { makeA4Jpeg } from "@/lib/images";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const InputSchema = z.object({
  theme: z.string().min(1).max(120),
  difficulty: z.enum(["PAUD", "ADVANCED"]).default("PAUD"),
});

const MetaSchema = z.object({
  title: z.string().min(5).max(120),
  description: z.string().min(10).max(600),
  hashtags: z.array(z.string()).min(3).max(30),
  keywords: z.array(z.string()).min(3).max(60),
  imagePrompt: z.string().min(20).max(5000),
  negativePrompt: z.string().min(0).max(3000),
});

const metaJsonSchema = {
  type: "object",
  additionalProperties: false,
  properties: {
    title: { type: "string", minLength: 5, maxLength: 120 },
    description: { type: "string", minLength: 10, maxLength: 600 },
    hashtags: {
      type: "array",
      minItems: 3,
      maxItems: 30,
      items: { type: "string" },
    },
    keywords: {
      type: "array",
      minItems: 3,
      maxItems: 60,
      items: { type: "string" },
    },
    imagePrompt: { type: "string", minLength: 20, maxLength: 5000 },
    negativePrompt: { type: "string", minLength: 0, maxLength: 3000 },
  },
  required: [
    "title",
    "description",
    "hashtags",
    "keywords",
    "imagePrompt",
    "negativePrompt",
  ],
} as const;

function isLearningTheme(theme: string): boolean {
  const t = theme.toLowerCase();
  return [
    "belajar",
    "learning",
    "study",
    "sekolah",
    "school",
    "math",
    "matematika",
    "alphabet",
    "abjad",
    "angka",
    "numbers",
    "letter",
    "huruf",
  ].some((k) => t.includes(k));
}

export async function POST(request: Request) {
  const gen = getGeneratorEnv();
  if (!gen.ENABLE_LOCAL_GENERATOR) {
    return NextResponse.json({ error: "disabled" }, { status: 404 });
  }

  const input = InputSchema.safeParse(await request.json().catch(() => null));
  if (!input.success) {
    return NextResponse.json(
      { error: "invalid_input", details: input.error.flatten() },
      { status: 400 },
    );
  }

  const blocked = findBlockedTerm(input.data.theme);
  if (blocked) {
    return NextResponse.json(
      { error: "blocked_theme", blockedTerm: blocked },
      { status: 400 },
    );
  }

  const client = new OpenAI({ apiKey: gen.OPENAI_API_KEY });

  const metaResponse = await client.responses.create({
    model: gen.OPENAI_TEXT_MODEL,
    instructions:
      "You write Pinterest metadata (English) and a safe prompt for generating an ORIGINAL kids coloring page line-art image. " +
      "Style: cute toddler-friendly coloring book line art, thick clean outlines, big simple shapes, minimal background details, large open areas to color. " +
      "Composition: centered main subject(s), keep wide empty margins for printing, and leave the bottom ~20% mostly empty. " +
      "Rules: NEVER reference copyrighted characters, brands, franchises, or famous names. " +
      "Make up an original character each time. " +
      "No logos. Avoid watermarks. Output must follow the JSON schema.",
    input:
      `Theme: ${input.data.theme}\n` +
      `Difficulty: ${input.data.difficulty}\n` +
      "Target: printable A4 portrait coloring page (will also be used as a Pinterest-friendly 9:16 image).\n" +
      "Style: black and white line art, thick clean outlines, big shapes for PAUD; more detail for ADVANCED, but still clean line art.\n" +
      "Also create: hashtags (with #) and keywords (without #).",
    text: {
      format: {
        type: "json_schema",
        name: "coloring_page_meta",
        schema: metaJsonSchema,
        strict: true,
      },
      verbosity: "low",
    },
  });

  const metaJson = JSON.parse(metaResponse.output_text);
  const meta = MetaSchema.parse(metaJson);

  const combinedText =
    meta.title +
    "\n" +
    meta.description +
    "\n" +
    meta.hashtags.join(" ") +
    "\n" +
    meta.keywords.join(", ") +
    "\n" +
    meta.imagePrompt;
  const blockedMeta = findBlockedTerm(combinedText);
  if (blockedMeta) {
    return NextResponse.json(
      { error: "blocked_meta", blockedTerm: blockedMeta },
      { status: 400 },
      );
  }

  const allowText = isLearningTheme(input.data.theme);

  const imagePrompt =
    "Black and white line art coloring page for kids.\n" +
    "Cute toddler-friendly coloring book style. Thick clean outlines. Big simple shapes. Large open areas to color.\n" +
    "Portrait 9:16 composition (will be padded to A4 for printing). Centered subject. Minimal simple background icons.\n" +
    "Leave the bottom ~20% mostly empty.\n" +
    "No shading, no gradients, no color, no gray fills.\n" +
    (allowText
      ? "Text rules: OK to include minimal educational text (single letters like A, B and a simple equation like 1+2=?). Keep it readable and correct. No other text.\n"
      : "No text.\n") +
    "No watermark, no logo.\n" +
    "Original character design, not from any franchise.\n" +
    `Details: ${meta.imagePrompt}\n` +
    (meta.negativePrompt ? `Avoid: ${meta.negativePrompt}\n` : "");

  const imageResponse = await client.images.generate({
    model: gen.OPENAI_IMAGE_MODEL,
    prompt: imagePrompt,
    size: "1024x1792",
    output_format: "jpeg",
    quality: "high",
  });

  const first = imageResponse.data?.[0];
  if (!first) {
    return NextResponse.json(
      { error: "image_generation_failed" },
      { status: 502 },
    );
  }

  if (first.b64_json) {
    const originalBytes = Buffer.from(first.b64_json, "base64");
    const a4Bytes = await makeA4Jpeg(originalBytes, { allowUpscale: true });
    return NextResponse.json({
      meta,
      imageBase64: first.b64_json,
      contentType: "image/jpeg",
      a4Base64: a4Bytes.toString("base64"),
      a4ContentType: "image/jpeg",
    });
  }

  if (first.url) {
    const r = await fetch(first.url);
    const arr = await r.arrayBuffer();
    const originalBytes = Buffer.from(arr);
    const b64 = originalBytes.toString("base64");
    const a4Bytes = await makeA4Jpeg(originalBytes, { allowUpscale: true });
    return NextResponse.json({
      meta,
      imageBase64: b64,
      contentType: r.headers.get("content-type") ?? "image/jpeg",
      a4Base64: a4Bytes.toString("base64"),
      a4ContentType: "image/jpeg",
    });
  }

  return NextResponse.json(
    { error: "image_generation_failed" },
    { status: 502 },
  );
}
