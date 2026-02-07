"use client";

import { useRouter } from "next/navigation";

export default function LibraryItemActions(props: {
  id: string;
  pageUrl: string;
  pinUrl: string;
}) {
  const router = useRouter();

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(props.pageUrl);
      alert("Link copied.");
    } catch {
      alert("Could not copy link.");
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
    router.refresh();
  }

  return (
    <div className="mt-3 flex flex-wrap gap-2">
      <a
        href={props.pageUrl}
        target="_blank"
        rel="noreferrer"
        className="rounded-md border border-black/15 px-3 py-2 text-xs font-medium hover:bg-black/5"
      >
        Preview
      </a>
      <a
        href={props.pinUrl}
        target="_blank"
        rel="noreferrer"
        className="rounded-md bg-[#E60023] px-3 py-2 text-xs font-medium text-white hover:bg-[#cc001f]"
      >
        Pin
      </a>
      <button
        type="button"
        onClick={copyLink}
        className="rounded-md border border-black/15 px-3 py-2 text-xs font-medium hover:bg-black/5"
      >
        Copy link
      </button>
      <button
        type="button"
        onClick={remove}
        className="rounded-md border border-red-600/30 px-3 py-2 text-xs font-medium text-red-700 hover:bg-red-50"
      >
        Delete
      </button>
    </div>
  );
}

