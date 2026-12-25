import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { authUsers } from "@/db/schema";
import { authCredentialsSchema } from "@/lib/auth-credentials";
import { verifyPassword } from "@/lib/password";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = authCredentialsSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: "invalid" }, { status: 400 });
  }

  const { login, password } = parsed.data;
  const [user] = await db
    .select({
      passwordHash: authUsers.passwordHash,
    })
    .from(authUsers)
    .where(eq(authUsers.login, login))
    .limit(1);

  if (!user || !(await verifyPassword(password, user.passwordHash))) {
    return NextResponse.json({ error: "credentials" }, { status: 401 });
  }

  return NextResponse.json({ ok: true });
}
