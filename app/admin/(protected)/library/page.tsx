import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getCoreEnv } from "@/lib/env";
import { buildPinterestPinCreateUrl } from "@/lib/pinterest";
import LibraryItemActions from "./LibraryItemActions";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function pickString(
  value: string | string[] | undefined,
  fallback = "",
): string {
  if (typeof value === "string") return value;
  if (Array.isArray(value)) return value[0] ?? fallback;
  return fallback;
}

export default async function LibraryPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const env = getCoreEnv();
  const sp = await searchParams;

  const q = pickString(sp.q).trim();
  const statusRaw = pickString(sp.status, "READY").toUpperCase();
  const status: "READY" | "DELETED" =
    statusRaw === "DELETED" ? "DELETED" : "READY";

  const page = Math.max(1, Number(pickString(sp.page, "1")) || 1);
  const pageSize = 24;
  const skip = (page - 1) * pageSize;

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

  const [items, total] = await prisma.$transaction([
    prisma.coloringPage.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: pageSize,
      skip,
    }),
    prisma.coloringPage.count({ where }),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const base = new URL(env.PUBLIC_BASE_URL);

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Library</h1>
          <p className="mt-1 text-sm text-black/70">
            {total} item{total === 1 ? "" : "s"} ({status})
          </p>
        </div>
        <Link
          href="/admin/new"
          className="rounded-md bg-black px-4 py-2 text-sm font-medium text-white hover:bg-black/90"
        >
          Upload new
        </Link>
      </div>

      <form className="mt-5 flex flex-wrap gap-2">
        <input
          name="q"
          defaultValue={q}
          placeholder="Search title/description…"
          className="w-full max-w-sm rounded-md border border-black/15 px-3 py-2 text-sm outline-none focus:border-black/30"
        />
        <select
          name="status"
          defaultValue={status}
          className="rounded-md border border-black/15 px-3 py-2 text-sm outline-none focus:border-black/30"
        >
          <option value="READY">READY</option>
          <option value="DELETED">DELETED</option>
        </select>
        <button
          type="submit"
          className="rounded-md border border-black/15 px-4 py-2 text-sm font-medium hover:bg-black/5"
        >
          Filter
        </button>
      </form>

      {items.length === 0 ? (
        <div className="mt-10 rounded-xl border border-black/10 bg-white p-6 text-sm text-black/70">
          No items found.
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => {
            const pageUrl = new URL(`/p/${item.id}`, base).toString();
            const pinUrl = buildPinterestPinCreateUrl({
              pageUrl,
              imageUrl: item.imageOriginalUrl,
              description: item.description,
            });
            return (
              <div
                key={item.id}
                className="rounded-xl border border-black/10 bg-white p-3"
              >
                <Link href={`/admin/edit/${item.id}`} className="block">
                  <img
                    src={item.imageThumbUrl}
                    alt={item.title}
                    className="aspect-[9/16] w-full rounded-lg border border-black/5 object-cover"
                    loading="lazy"
                  />
                  <div className="mt-3">
                    <p className="line-clamp-2 text-sm font-semibold">
                      {item.title}
                    </p>
                    <p className="mt-1 text-xs text-black/60">
                      {item.source} · {new Date(item.createdAt).toLocaleString()}
                    </p>
                  </div>
                </Link>
                <LibraryItemActions id={item.id} pageUrl={pageUrl} pinUrl={pinUrl} />
              </div>
            );
          })}
        </div>
      )}

      <div className="mt-8 flex items-center justify-between text-sm">
        <Link
          href={{
            pathname: "/admin/library",
            query: { q, status, page: String(Math.max(1, page - 1)) },
          }}
          aria-disabled={page <= 1}
          className={`rounded-md border border-black/15 px-3 py-2 font-medium ${
            page <= 1 ? "pointer-events-none opacity-40" : "hover:bg-black/5"
          }`}
        >
          Prev
        </Link>
        <span className="text-black/70">
          Page {page} / {totalPages}
        </span>
        <Link
          href={{
            pathname: "/admin/library",
            query: { q, status, page: String(Math.min(totalPages, page + 1)) },
          }}
          aria-disabled={page >= totalPages}
          className={`rounded-md border border-black/15 px-3 py-2 font-medium ${
            page >= totalPages
              ? "pointer-events-none opacity-40"
              : "hover:bg-black/5"
          }`}
        >
          Next
        </Link>
      </div>
    </div>
  );
}
