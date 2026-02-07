import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCoreEnv } from "@/lib/env";
import EditForm from "./EditForm";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export default async function EditPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const env = getCoreEnv();
  const item = await prisma.coloringPage.findUnique({ where: { id } });
  if (!item) return notFound();

  const pageUrl = new URL(`/p/${item.id}`, env.PUBLIC_BASE_URL).toString();

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold tracking-tight">Edit</h1>
        <p className="mt-1 text-sm text-black/70">
          ID: <span className="font-mono">{item.id}</span> · {item.source} ·{" "}
          {item.status}
        </p>
      </div>

      <EditForm
        id={item.id}
        pageUrl={pageUrl}
        title={item.title}
        description={item.description}
        hashtags={item.hashtags}
        keywords={item.keywords}
        pinterestPinUrl={item.pinterestPinUrl}
        pinnedAt={item.pinnedAt ? item.pinnedAt.toISOString() : null}
        imageOriginalUrl={item.imageOriginalUrl}
      />
    </div>
  );
}
