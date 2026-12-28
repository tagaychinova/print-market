"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/orders", label: "Заказы и печать" },
  { href: "/products", label: "Каталог и зоны печати" },
  { href: "/inventory", label: "Склад болванок" },
  { href: "/category", label: "Категории" },
] as const;

export function AdminNav() {
  const pathname = usePathname() ?? "";

  return (
    <aside className="flex w-60 shrink-0 flex-col gap-1 border-r border-black/10 bg-white p-4 dark:border-white/15 dark:bg-zinc-950">
      {links.map((link) => {
        const active =
          pathname === link.href || pathname.startsWith(`${link.href}/`);

        return (
          <Link
            key={link.href}
            href={link.href}
            aria-current={active ? "page" : undefined}
            className={`rounded-lg px-3 py-2 text-sm no-underline ${
              active
                ? "bg-zinc-900 text-white"
                : "text-zinc-700 hover:bg-black/5 dark:text-zinc-200 dark:hover:bg-white/10"
            }`}
          >
            {link.label}
          </Link>
        );
      })}
    </aside>
  );
}
