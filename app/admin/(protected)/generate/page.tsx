"use client";

import { useMemo, useState } from "react";

type Difficulty = "PAUD" | "ADVANCED";

type GeneratedMeta = {
  title: string;
  description: string;
  hashtags: string[];
  keywords: string[];
  imagePrompt: string;
  negativePrompt: string;
};

type PreviewVariant = "A4" | "ORIGINAL";

export default function GenerateLocalPage() {
  const [theme, setTheme] = useState("");
  const [difficulty, setDifficulty] = useState<Difficulty>("PAUD");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [meta, setMeta] = useState<GeneratedMeta | null>(null);
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [contentType, setContentType] = useState<string>("image/jpeg");

  const [a4Base64, setA4Base64] = useState<string | null>(null);
  const [a4ContentType, setA4ContentType] = useState<string>("image/jpeg");

  const [previewVariant, setPreviewVariant] =
    useState<PreviewVariant>("A4");

  const imageUrl = useMemo(() => {
    if (!imageBase64) return null;
    return `data:${contentType};base64,${imageBase64}`;
  }, [contentType, imageBase64]);

  const a4ImageUrl = useMemo(() => {
    if (!a4Base64) return null;
    return `data:${a4ContentType};base64,${a4Base64}`;
  }, [a4Base64, a4ContentType]);

  const previewUrl = previewVariant === "A4" ? a4ImageUrl ?? imageUrl : imageUrl;
  const previewAspectClass =
    previewVariant === "A4" ? "aspect-[2480/3508]" : "aspect-[9/16]";

  async function generate() {
    setError(null);
    setLoading(true);
    setMeta(null);
    setImageBase64(null);
    setA4Base64(null);
    setPreviewVariant("A4");
    try {
      const res = await fetch("/api/local/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ theme, difficulty }),
      });
      const json = (await res.json().catch(() => null)) as
        | {
            meta?: GeneratedMeta;
            imageBase64?: string;
            contentType?: string;
            a4Base64?: string;
            a4ContentType?: string;
          }
        | { error?: string; blockedTerm?: string }
        | null;

      if (!res.ok || !json) {
        setError("Generate failed.");
        return;
      }
      if ("blockedTerm" in json && json.blockedTerm) {
        setError(`Blocked term detected: ${json.blockedTerm}`);
        return;
      }

      if (!("meta" in json) || !json.meta || !json.imageBase64) {
        setError("Generate failed.");
        return;
      }

      setMeta(json.meta);
      setImageBase64(json.imageBase64);
      setContentType(json.contentType ?? "image/jpeg");
      setA4Base64(json.a4Base64 ?? null);
      setA4ContentType(json.a4ContentType ?? "image/jpeg");
    } catch {
      setError("Generate failed.");
    } finally {
      setLoading(false);
    }
  }

  async function publish() {
    if (!meta || !imageBase64) return;
    setError(null);
    setLoading(true);
    try {
      const bytes = Uint8Array.from(atob(imageBase64), (c) => c.charCodeAt(0));
      const blob = new Blob([bytes], { type: "image/jpeg" });
      const file = new File([blob], "generated.jpg", { type: "image/jpeg" });

      const fd = new FormData();
      fd.append("source", "LOCAL_AI");
      fd.append("theme", theme);
      fd.append("difficulty", difficulty);
      fd.append("prompt", meta.imagePrompt);
      fd.append("negativePrompt", meta.negativePrompt);

      fd.append("title", meta.title);
      fd.append("description", meta.description);
      fd.append("hashtags", meta.hashtags.join(", "));
      fd.append("keywords", meta.keywords.join(", "));
      fd.append("file", file, "generated.jpg");

      const res = await fetch("/api/pages", { method: "POST", body: fd });
      const json = (await res.json().catch(() => null)) as
        | { item?: { id: string } }
        | { error?: string }
        | null;

      if (!res.ok || !json || !("item" in json) || !json.item?.id) {
        setError((json && "error" in json && json.error) || "Upload failed.");
        return;
      }

      window.location.href = `/admin/edit/${json.item.id}`;
    } catch {
      setError("Upload failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-semibold tracking-tight">
        Generate (Local only)
      </h1>
      <p className="mt-1 text-sm text-black/70">
        AI generation runs only on your local machine (enable with
        <span className="font-mono"> ENABLE_LOCAL_GENERATOR=true</span>).
      </p>

      <div className="mt-6 grid gap-4 rounded-xl border border-black/10 bg-white p-5">
        <div className="grid gap-2">
          <label className="text-sm font-medium">Theme</label>
          <input
            value={theme}
            onChange={(e) => setTheme(e.target.value)}
            className="w-full rounded-md border border-black/15 px-3 py-2 text-sm outline-none focus:border-black/30"
            placeholder="e.g. dinosaurus lucu, bermain di taman, belajar di kelas"
          />
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setTheme("dinosaurus lucu")}
              className="rounded-md border border-black/10 bg-white px-3 py-1.5 text-xs hover:bg-black/5"
            >
              Dinosaurus
            </button>
            <button
              type="button"
              onClick={() => setTheme("bermain di taman")}
              className="rounded-md border border-black/10 bg-white px-3 py-1.5 text-xs hover:bg-black/5"
            >
              Bermain
            </button>
            <button
              type="button"
              onClick={() => setTheme("belajar di kelas")}
              className="rounded-md border border-black/10 bg-white px-3 py-1.5 text-xs hover:bg-black/5"
            >
              Belajar
            </button>
          </div>
        </div>

        <div className="grid gap-2">
          <label className="text-sm font-medium">Difficulty</label>
          <select
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value as Difficulty)}
            className="w-full rounded-md border border-black/15 px-3 py-2 text-sm outline-none focus:border-black/30"
          >
            <option value="PAUD">PAUD (simple, big shapes)</option>
            <option value="ADVANCED">Advanced (more detail)</option>
          </select>
        </div>

        {error ? <p className="text-sm text-red-600">{error}</p> : null}

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={generate}
            disabled={loading || !theme.trim()}
            className="rounded-md bg-black px-4 py-2 text-sm font-medium text-white hover:bg-black/90 disabled:opacity-60"
          >
            {loading ? "Working…" : "Generate"}
          </button>

          {meta && imageBase64 ? (
            <button
              type="button"
              onClick={publish}
              disabled={loading}
              className="rounded-md bg-[#0B5FFF] px-4 py-2 text-sm font-medium text-white hover:bg-[#0A55E6] disabled:opacity-60"
            >
              Upload to hosting
            </button>
          ) : null}
        </div>
      </div>

      {meta && previewUrl ? (
        <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_360px]">
          <div className="rounded-xl border border-black/10 bg-white p-5">
            <h2 className="text-sm font-semibold">Metadata (editable)</h2>
            <div className="mt-3 grid gap-3">
              <div className="grid gap-1">
                <label className="text-xs font-medium">Title</label>
                <input
                  value={meta.title}
                  onChange={(e) =>
                    setMeta({ ...meta, title: e.target.value })
                  }
                  className="w-full rounded-md border border-black/15 px-3 py-2 text-sm outline-none focus:border-black/30"
                />
              </div>
              <div className="grid gap-1">
                <label className="text-xs font-medium">Description</label>
                <textarea
                  value={meta.description}
                  onChange={(e) =>
                    setMeta({ ...meta, description: e.target.value })
                  }
                  className="min-h-[120px] w-full rounded-md border border-black/15 px-3 py-2 text-sm outline-none focus:border-black/30"
                />
              </div>
              <div className="grid gap-1">
                <label className="text-xs font-medium">Hashtags</label>
                <input
                  value={meta.hashtags.join(", ")}
                  onChange={(e) =>
                    setMeta({
                      ...meta,
                      hashtags: e.target.value
                        .split(/[\n,]+/g)
                        .map((s) => s.trim())
                        .filter(Boolean),
                    })
                  }
                  className="w-full rounded-md border border-black/15 px-3 py-2 text-sm outline-none focus:border-black/30"
                />
              </div>
              <div className="grid gap-1">
                <label className="text-xs font-medium">Keywords</label>
                <input
                  value={meta.keywords.join(", ")}
                  onChange={(e) =>
                    setMeta({
                      ...meta,
                      keywords: e.target.value
                        .split(/[\n,]+/g)
                        .map((s) => s.trim())
                        .filter(Boolean),
                    })
                  }
                  className="w-full rounded-md border border-black/15 px-3 py-2 text-sm outline-none focus:border-black/30"
                />
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-black/10 bg-white p-4">
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setPreviewVariant("A4")}
                disabled={!a4ImageUrl}
                className="rounded-md border border-black/10 bg-white px-3 py-1.5 text-xs hover:bg-black/5 disabled:opacity-60"
              >
                Preview A4
              </button>
              <button
                type="button"
                onClick={() => setPreviewVariant("ORIGINAL")}
                className="rounded-md border border-black/10 bg-white px-3 py-1.5 text-xs hover:bg-black/5"
              >
                Preview 9:16
              </button>

              {a4ImageUrl ? (
                <a
                  href={a4ImageUrl}
                  download="coloring-page-a4.jpg"
                  className="rounded-md bg-black px-3 py-1.5 text-xs font-medium text-white hover:bg-black/90"
                >
                  Download A4 JPG
                </a>
              ) : null}
            </div>
            <img
              src={previewUrl}
              alt={meta.title}
              className={`${previewAspectClass} w-full rounded-lg border border-black/5 object-cover`}
            />
          </div>
        </div>
      ) : null}
    </div>
  );
}
