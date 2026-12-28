import type { Metadata } from "next";
import { AdminNav } from "@/components/AdminNav";
import { getAdminAccess } from "@/lib/admin-access";
import "./globals.css";

export const metadata: Metadata = {
  title: "Print Market Admin",
  description: "Админка Print Market",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const access = await getAdminAccess();

  return (
    <html lang="ru">
      <body>
        <header className="border-b border-black/10 bg-zinc-50 px-6 py-4 dark:border-white/15 dark:bg-black">
          <a href="/" className="text-sm font-semibold text-zinc-900 no-underline dark:text-zinc-50">
            Print Market
          </a>
        </header>
        {access === "ok" ? (
          <div className="admin">
            <div className="flex min-h-[calc(100vh-4.5rem)] w-full bg-zinc-50 text-zinc-900 dark:bg-black dark:text-zinc-50">
              <AdminNav />
              <section className="min-w-0 flex-1 bg-white p-6 dark:bg-black">
                {children}
              </section>
            </div>
          </div>
        ) : (
          <p className="w-full p-6 text-zinc-700 dark:text-zinc-200">
            {access === "guest"
              ? "Войдите под пользователем с ролью admin"
              : "Недостаточно прав. Нужна роль admin."}
          </p>
        )}
      </body>
    </html>
  );
}
