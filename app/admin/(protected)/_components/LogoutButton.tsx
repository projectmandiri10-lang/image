"use client";

import { useRouter } from "next/navigation";

export default function LogoutButton() {
  const router = useRouter();

  async function logout() {
    try {
      await fetch("/api/admin/logout", { method: "POST" });
    } finally {
      router.replace("/admin/login");
      router.refresh();
    }
  }

  return (
    <button
      type="button"
      onClick={logout}
      className="rounded-md border border-black/15 px-3 py-2 text-sm font-medium hover:bg-black/5"
    >
      Logout
    </button>
  );
}

