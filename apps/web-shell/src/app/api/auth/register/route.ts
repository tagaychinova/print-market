import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { authUsers, roles } from "@/db/schema";
import { authCredentialsSchema } from "@/lib/auth-credentials";
import { hashPassword } from "@/lib/password";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = authCredentialsSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: "invalid" }, { status: 400 });
  }

  const { login, password } = parsed.data;
  const existing = await db
    .select({ id: authUsers.id })
    .from(authUsers)
    .where(eq(authUsers.login, login))
    .limit(1);

  if (existing.length > 0) {
    return NextResponse.json({ error: "taken" }, { status: 409 });
  }

  const [userRole] = await db
    .select({ id: roles.id })
    .from(roles)
    .where(eq(roles.name, "user"))
    .limit(1);

  if (!userRole) {
    return NextResponse.json({ error: "roles" }, { status: 500 });
  }

  await db.insert(authUsers).values({
    login,
    passwordHash: await hashPassword(password),
    roleId: userRole.id,
  });

  return NextResponse.json({ ok: true }, { status: 201 });
}
