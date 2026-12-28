import { eq } from "drizzle-orm";
import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { db } from "@/db";
import { authUsers } from "@/db/schema";
import { authCredentialsSchema } from "@/lib/auth-credentials";
import { verifyPassword } from "@/lib/password";

export const { handlers, auth, signIn, signOut } = NextAuth({
  trustHost: true,
  session: { strategy: "jwt" },
  providers: [
    Credentials({
      credentials: {
        email: {},
        password: {},
      },
      async authorize(credentials) {
        const parsed = authCredentialsSchema.safeParse({
          login: credentials.email,
          password: credentials.password,
        });

        if (!parsed.success) {
          return null;
        }

        const [user] = await db
          .select({
            id: authUsers.id,
            login: authUsers.login,
            passwordHash: authUsers.passwordHash,
          })
          .from(authUsers)
          .where(eq(authUsers.login, parsed.data.login))
          .limit(1);

        if (!user || !(await verifyPassword(parsed.data.password, user.passwordHash))) {
          return null;
        }

        return { id: user.id, email: user.login };
      },
    }),
  ],
  callbacks: {
    jwt({ token, user }) {
      if (user?.id) {
        token.sub = user.id;
      }
      return token;
    },
    session({ session, token }) {
      if (session.user && token.sub) {
        session.user.id = token.sub;
      }
      return session;
    },
  },
});
