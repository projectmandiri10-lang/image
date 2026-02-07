import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCoreEnv } from "@/lib/env";
import { buildPinterestPinCreateUrl } from "@/lib/pinterest";
import ShareButtons from "./ShareButtons";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const env = getCoreEnv();
  const item = await prisma.coloringPage.findFirst({
    where: { id, status: "READY" },
  });

  if (!item) {
    return {
      title: "Not found",
      robots: { index: false, follow: false },
    };
  }

  const base = new URL(env.PUBLIC_BASE_URL);
  const pageUrl = new URL(`/p/${item.id}`, base).toString();

  return {
    metadataBase: base,
    title: item.title,
    description: item.description,
    openGraph: {
      title: item.title,
      description: item.description,
      url: pageUrl,
      images: [{ url: item.imageOriginalUrl }],
      type: "article",
    },
    twitter: {
      card: "summary_large_image",
      title: item.title,
      description: item.description,
      images: [item.imageOriginalUrl],
    },
  };
}

export default async function PreviewPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const env = getCoreEnv();
  const item = await prisma.coloringPage.findFirst({
    where: { id, status: "READY" },
  });
  if (!item) return notFound();

  const base = new URL(env.PUBLIC_BASE_URL);
  const pageUrl = new URL(`/p/${item.id}`, base).toString();
  const pinUrl = buildPinterestPinCreateUrl({
    pageUrl,
    imageUrl: item.imageOriginalUrl,
    description: item.description,
  });

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      {env.HILLTOPADS_HEAD_SNIPPET ? (
        <div
          dangerouslySetInnerHTML={{ __html: env.HILLTOPADS_HEAD_SNIPPET }}
        />
      ) : null}

      <header className="mb-6">
        <h1 className="text-2xl font-semibold tracking-tight">{item.title}</h1>
        <p className="mt-2 text-sm text-black/70">{item.description}</p>
      </header>

      <div className="rounded-xl border border-black/10 bg-white p-3">
        <img
          src={item.imageOriginalUrl}
          alt={item.title}
          className="h-auto w-full rounded-lg"
          loading="eager"
        />
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-2">
        <a
          href={pinUrl}
          target="_blank"
          rel="noreferrer"
          className="rounded-md bg-[#E60023] px-3 py-2 text-sm font-medium text-white hover:bg-[#cc001f]"
        >
          Pin on Pinterest
        </a>
        <a
          href={`/download/${item.id}?variant=a4`}
          className="rounded-md bg-black px-3 py-2 text-sm font-medium text-white hover:bg-black/90"
        >
          Download (A4 JPG)
        </a>
        <a
          href={`/download/${item.id}?variant=original`}
          className="rounded-md border border-black/15 px-3 py-2 text-sm font-medium hover:bg-black/5"
        >
          Download (Original)
        </a>
      </div>

      <div className="mt-4">
        <ShareButtons
          pageUrl={pageUrl}
          title={item.title}
          description={item.description}
        />
      </div>

      {(item.hashtags.length > 0 || item.keywords.length > 0) && (
        <div className="mt-8 rounded-xl border border-black/10 bg-white p-4 text-sm">
          {item.hashtags.length > 0 ? (
            <>
              <p className="font-medium">Hashtags</p>
              <p className="mt-2 text-black/70">{item.hashtags.join(" ")}</p>
            </>
          ) : null}

          {item.keywords.length > 0 ? (
            <>
              <p className="mt-4 font-medium">Keywords</p>
              <p className="mt-2 text-black/70">{item.keywords.join(", ")}</p>
            </>
          ) : null}
        </div>
      )}

      {env.HILLTOPADS_BODY_SNIPPET ? (
        <div
          className="mt-10"
          dangerouslySetInnerHTML={{ __html: env.HILLTOPADS_BODY_SNIPPET }}
        />
      ) : null}

      <footer className="mt-10 text-xs text-black/50">
        <div className="flex flex-wrap gap-3">
          <Link href="/" className="hover:underline">
            Home
          </Link>
          <span>·</span>
          <span>Printable A4 + Pinterest 9:16</span>
        </div>
      </footer>
    </div>
  );
}
