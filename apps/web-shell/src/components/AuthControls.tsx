"use client";

import { signOut, useSession } from "next-auth/react";
import { useTranslations } from "next-intl";
import { Popup } from "@/components/Popup";
import { SignInDialog } from "@/components/SignInDialog";

export function AuthControls() {
  const t = useTranslations("Header");
  const { data: session, status } = useSession();

  if (status === "authenticated" && session.user?.email) {
    const initial =
      Array.from(session.user.email)[0]?.toLocaleUpperCase("ru") ?? "";

    return (
      <Popup
        label={session.user.email}
        trigger={initial}
        triggerClassName="login-avatar flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-zinc-900 text-sm font-semibold text-white hover:bg-zinc-700"
        triggerStyle={{ backgroundColor: "#18181b", color: "#ffffff" }}
      >
        <button
          type="button"
          role="menuitem"
          onClick={() => signOut({ redirect: false })}
          className="account-menu-item w-full cursor-pointer rounded-lg px-3 py-2 text-left text-sm text-zinc-900 hover:bg-black/5 dark:text-zinc-50 dark:hover:bg-white/10"
        >
          {t("signOut")}
        </button>
      </Popup>
    );
  }

  return <SignInDialog />;
}
