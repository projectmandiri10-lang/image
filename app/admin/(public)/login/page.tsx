import { Suspense } from "react";
import LoginClient from "./LoginClient";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export default function AdminLoginPage() {
  return (
    <Suspense
      fallback={<main className="mx-auto max-w-md px-6 py-14">Loading…</main>}
    >
      <LoginClient />
    </Suspense>
  );
}

