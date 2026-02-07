"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";

export default function EditForm(props: {
  id: string;
  pageUrl: string;
  title: string;
  description: string;
  hashtags: string[];
  keywords: string[];
  pinterestPinUrl: string | null;
  pinnedAt: string | null;
  imageOriginalUrl: string;
}) {
  const router = useRouter();

  const [title, setTitle] = useState(props.title);
  const [description, setDescription] = useState(props.description);
  const [hashtags, setHashtags] = useState(props.hashtags.join(", "));
  const [keywords, setKeywords] = useState(props.keywords.join(", "));
  const [pinterestPinUrl, setPinterestPinUrl] = useState(
    props.pinterestPinUrl ?? "",
  );

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const previewPath = useMemo(() => `/p/${props.id}`, [props.id]);
  const pinCreateUrl = useMemo(() => {
    const u = new URL("https://www.pinterest.com/pin/create/button/");
    u.searchParams.set("url", props.pageUrl);
    u.searchParams.set("media", props.imageOriginalUrl);
    u.searchParams.set("description", description);
    return u.toString();
  }, [description, props.imageOriginalUrl, props.pageUrl]);

  async function save() {
    setError(null);
    setLoading(true);
    try {
      const payload: Record<string, unknown> = {
        title,
        description,
        hashtags,
        keywords,
        pinterestPinUrl,
      };
      if (pinterestPinUrl.trim()) {
        payload.pinnedAt = new Date().toISOString();
      } else {
        payload.pinnedAt = "";
      }

      const res = await fetch(`/api/pages/${props.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        setError("Save failed.");
        return;
      }
      router.refresh();
      alert("Saved.");
    } catch {
      setError("Save failed.");
    } finally {
      setLoading(false);
    }
  }

  async function remove() {
    const ok = confirm("Delete this item (soft delete)?");
    if (!ok) return;
    const res = await fetch(`/api/pages/${props.id}`, { method: "DELETE" });
    if (!res.ok) {
      alert("Delete failed.");
      return;
    }
    router.replace("/admin/library");
    router.refresh();
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
      <div className="rounded-xl border border-black/10 bg-white p-5">
        <div className="grid gap-4">
          <div className="grid gap-2">
            <label className="text-sm font-medium">Title</label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-md border border-black/15 px-3 py-2 text-sm outline-none focus:border-black/30"
            />
          </div>

          <div className="grid gap-2">
            <label className="text-sm font-medium">Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="min-h-[140px] w-full rounded-md border border-black/15 px-3 py-2 text-sm outline-none focus:border-black/30"
            />
          </div>

          <div className="grid gap-2">
            <label className="text-sm font-medium">Hashtags</label>
            <input
              value={hashtags}
              onChange={(e) => setHashtags(e.target.value)}
              className="w-full rounded-md border border-black/15 px-3 py-2 text-sm outline-none focus:border-black/30"
            />
          </div>

          <div className="grid gap-2">
            <label className="text-sm font-medium">Keywords</label>
            <input
              value={keywords}
              onChange={(e) => setKeywords(e.target.value)}
              className="w-full rounded-md border border-black/15 px-3 py-2 text-sm outline-none focus:border-black/30"
            />
          </div>

          <div className="grid gap-2">
            <label className="text-sm font-medium">Pinterest Pin URL</label>
            <input
              value={pinterestPinUrl}
              onChange={(e) => setPinterestPinUrl(e.target.value)}
              className="w-full rounded-md border border-black/15 px-3 py-2 text-sm outline-none focus:border-black/30"
              placeholder="https://www.pinterest.com/pin/..."
            />
            <p className="text-xs text-black/60">
              Optional. Paste the final pin URL after you create the pin.
            </p>
          </div>

          {props.pinnedAt ? (
            <p className="text-xs text-black/60">
              Pinned at: {new Date(props.pinnedAt).toLocaleString()}
            </p>
          ) : null}

          {error ? <p className="text-sm text-red-600">{error}</p> : null}

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={save}
              disabled={loading}
              className="rounded-md bg-black px-4 py-2 text-sm font-medium text-white hover:bg-black/90 disabled:opacity-60"
            >
              {loading ? "Saving…" : "Save"}
            </button>
            <a
              href={previewPath}
              target="_blank"
              rel="noreferrer"
              className="rounded-md border border-black/15 px-4 py-2 text-sm font-medium hover:bg-black/5"
            >
              Preview
            </a>
            <a
              href={pinCreateUrl}
              target="_blank"
              rel="noreferrer"
              className="rounded-md bg-[#E60023] px-4 py-2 text-sm font-medium text-white hover:bg-[#cc001f]"
            >
              Create Pin
            </a>
            <button
              type="button"
              onClick={remove}
              className="rounded-md border border-red-600/30 px-4 py-2 text-sm font-medium text-red-700 hover:bg-red-50"
            >
              Delete
            </button>
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-black/10 bg-white p-4">
        <img
          src={props.imageOriginalUrl}
          alt={props.title}
          className="aspect-[9/16] w-full rounded-lg border border-black/5 object-cover"
          loading="lazy"
        />
        <div className="mt-4 grid gap-2">
          <a
            href={`/download/${props.id}?variant=a4`}
            className="rounded-md bg-black px-4 py-2 text-center text-sm font-medium text-white hover:bg-black/90"
          >
            Download (A4 JPG)
          </a>
          <a
            href={`/download/${props.id}?variant=original`}
            className="rounded-md border border-black/15 px-4 py-2 text-center text-sm font-medium hover:bg-black/5"
          >
            Download (Original)
          </a>
        </div>
      </div>
    </div>
  );
}
