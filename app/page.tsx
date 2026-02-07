import Link from "next/link";

export default function Home() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-12">
      <h1 className="text-3xl font-semibold tracking-tight">
        Coloring Page CMS
      </h1>
      <p className="mt-3 text-sm text-black/70">
        Upload images + manage titles/descriptions/hashtags/keywords, then share
        unique preview links for Pinterest.
      </p>

      <div className="mt-8 flex flex-wrap gap-3">
        <Link
          href="/admin/library"
          className="rounded-md bg-black px-4 py-2 text-sm font-medium text-white hover:bg-black/90"
        >
          Open Admin
        </Link>
        <Link
          href="/admin/new"
          className="rounded-md border border-black/15 px-4 py-2 text-sm font-medium hover:bg-black/5"
        >
          Upload New Image
        </Link>
      </div>

      <div className="mt-10 rounded-lg border border-black/10 bg-white p-4 text-sm">
        <p className="font-medium">Public preview links</p>
        <p className="mt-1 text-black/70">
          Each item gets a unique URL:{" "}
          <span className="font-mono">/p/&lt;id&gt;</span>
        </p>
      </div>
    </main>
  );
}

