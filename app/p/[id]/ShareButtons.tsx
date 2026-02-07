"use client";

import { useMemo } from "react";

export default function ShareButtons(props: {
  pageUrl: string;
  title: string;
  description: string;
}) {
  const text = useMemo(() => {
    const t = props.title.trim();
    const d = props.description.trim();
    return d ? `${t} — ${d}` : t;
  }, [props.description, props.title]);

  async function shareNative() {
    if (!("share" in navigator)) return;
    try {
      await navigator.share({ title: props.title, text, url: props.pageUrl });
    } catch {
      // ignore
    }
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(props.pageUrl);
      alert("Link copied.");
    } catch {
      alert("Could not copy link.");
    }
  }

  const fb = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
    props.pageUrl,
  )}`;
  const x = `https://twitter.com/intent/tweet?text=${encodeURIComponent(
    props.title,
  )}&url=${encodeURIComponent(props.pageUrl)}`;
  const wa = `https://wa.me/?text=${encodeURIComponent(
    `${props.title}\n${props.pageUrl}`,
  )}`;

  return (
    <div className="flex flex-wrap gap-2">
      <button
        type="button"
        onClick={shareNative}
        className="rounded-md bg-black px-3 py-2 text-sm font-medium text-white hover:bg-black/90"
      >
        Share
      </button>
      <button
        type="button"
        onClick={copy}
        className="rounded-md border border-black/15 px-3 py-2 text-sm font-medium hover:bg-black/5"
      >
        Copy link
      </button>
      <a
        className="rounded-md border border-black/15 px-3 py-2 text-sm font-medium hover:bg-black/5"
        href={fb}
        target="_blank"
        rel="noreferrer"
      >
        Facebook
      </a>
      <a
        className="rounded-md border border-black/15 px-3 py-2 text-sm font-medium hover:bg-black/5"
        href={x}
        target="_blank"
        rel="noreferrer"
      >
        X
      </a>
      <a
        className="rounded-md border border-black/15 px-3 py-2 text-sm font-medium hover:bg-black/5"
        href={wa}
        target="_blank"
        rel="noreferrer"
      >
        WhatsApp
      </a>
    </div>
  );
}
