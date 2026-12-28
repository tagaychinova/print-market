import { eq } from "drizzle-orm";
import { auth } from "@/auth";
import { db } from "@/db";
import { authUsers, roles } from "@/db/schema";

export async function getAdminAccess() {
  const session = await auth();

  if (!session?.user?.id) {
    return "guest" as const;
  }

  const [account] = await db
    .select({ role: roles.name })
    .from(authUsers)
    .innerJoin(roles, eq(authUsers.roleId, roles.id))
    .where(eq(authUsers.id, session.user.id))
    .limit(1);

  if (account?.role !== "admin") {
    return "forbidden" as const;
  }

  return "ok" as const;
}
