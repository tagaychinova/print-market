import { NextResponse } from "next/server";
import { getAdminAccess } from "@/lib/admin-access";

export async function requireAdmin() {
  const access = await getAdminAccess();

  if (access === "guest") {
    return {
      error: NextResponse.json({ error: "unauthorized" }, { status: 401 }),
    };
  }

  if (access === "forbidden") {
    return {
      error: NextResponse.json({ error: "forbidden" }, { status: 403 }),
    };
  }

  return { ok: true as const };
}
