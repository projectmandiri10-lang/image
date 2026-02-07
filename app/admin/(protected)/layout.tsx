import Link from "next/link";
import { getGeneratorEnv } from "@/lib/env";
import LogoutButton from "./_components/LogoutButton";

export default function AdminLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const gen = getGeneratorEnv();

  return (
    <div className="min-h-screen bg-[#fafafa]">
      <header className="border-b border-black/10 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <Link href="/admin/library" className="font-semibold tracking-tight">
            Coloring Page Admin
          </Link>
          <nav className="flex flex-wrap items-center gap-2">
            {gen.ENABLE_LOCAL_GENERATOR ? (
              <Link
                href="/admin/generate"
                className="rounded-md border border-black/15 px-3 py-2 text-sm font-medium hover:bg-black/5"
              >
                Generate (Local)
              </Link>
            ) : null}
            <Link
              href="/admin/new"
              className="rounded-md border border-black/15 px-3 py-2 text-sm font-medium hover:bg-black/5"
            >
              Upload
            </Link>
            <Link
              href="/admin/library"
              className="rounded-md border border-black/15 px-3 py-2 text-sm font-medium hover:bg-black/5"
            >
              Library
            </Link>
            <LogoutButton />
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6">{children}</main>
    </div>
  );
}

