"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function UploadNewPage() {
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [hashtags, setHashtags] = useState("");
  const [keywords, setKeywords] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!file) {
      setError("Please choose an image.");
      return;
    }

    setLoading(true);
    try {
      const fd = new FormData();
      fd.append("title", title);
      fd.append("description", description);
      fd.append("hashtags", hashtags);
      fd.append("keywords", keywords);
      fd.append("file", file, file.name);

      const res = await fetch("/api/pages", { method: "POST", body: fd });
      const json = (await res.json().catch(() => null)) as
        | { item?: { id: string } }
        | { error?: string }
        | null;

      if (!res.ok || !json || !("item" in json) || !json.item?.id) {
        setError(
          (json && "error" in json && json.error) || "Upload failed.",
        );
        return;
      }

      router.replace(`/admin/edit/${json.item.id}`);
      router.refresh();
    } catch {
      setError("Upload failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-semibold tracking-tight">Upload new</h1>
      <p className="mt-1 text-sm text-black/70">
        Fill title/description/hashtags/keywords and upload an image (ideally
        9:16 for Pinterest). The server will also create an A4 printable JPG.
      </p>

      <form
        onSubmit={onSubmit}
        className="mt-6 grid gap-4 rounded-xl border border-black/10 bg-white p-5"
      >
        <div className="grid gap-2">
          <label className="text-sm font-medium">Title</label>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full rounded-md border border-black/15 px-3 py-2 text-sm outline-none focus:border-black/30"
            placeholder="e.g. Cute Rocket Coloring Page"
            required
          />
        </div>

        <div className="grid gap-2">
          <label className="text-sm font-medium">Description</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="min-h-[110px] w-full rounded-md border border-black/15 px-3 py-2 text-sm outline-none focus:border-black/30"
            placeholder="Short Pinterest-friendly description…"
            required
          />
        </div>

        <div className="grid gap-2">
          <label className="text-sm font-medium">Hashtags</label>
          <input
            value={hashtags}
            onChange={(e) => setHashtags(e.target.value)}
            className="w-full rounded-md border border-black/15 px-3 py-2 text-sm outline-none focus:border-black/30"
            placeholder="#coloringpage, #kidsactivities, #printable"
          />
          <p className="text-xs text-black/60">
            Comma or newline separated. “#” will be added if missing.
          </p>
        </div>

        <div className="grid gap-2">
          <label className="text-sm font-medium">Keywords</label>
          <input
            value={keywords}
            onChange={(e) => setKeywords(e.target.value)}
            className="w-full rounded-md border border-black/15 px-3 py-2 text-sm outline-none focus:border-black/30"
            placeholder="coloring page, printable a4, toddler, line art"
          />
          <p className="text-xs text-black/60">
            Comma or newline separated.
          </p>
        </div>

        <div className="grid gap-2">
          <label className="text-sm font-medium">Image file</label>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            className="block w-full text-sm"
            required
          />
        </div>

        {error ? <p className="text-sm text-red-600">{error}</p> : null}

        <button
          type="submit"
          disabled={loading}
          className="rounded-md bg-black px-4 py-2 text-sm font-medium text-white hover:bg-black/90 disabled:opacity-60"
        >
          {loading ? "Uploading…" : "Upload"}
        </button>
      </form>
    </div>
  );
}

