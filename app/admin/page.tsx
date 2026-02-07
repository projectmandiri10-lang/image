import { redirect } from "next/navigation";

export const runtime = "nodejs";

export default function AdminRootPage() {
  redirect("/admin/library");
}

