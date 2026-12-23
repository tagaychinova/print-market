"use client";

import { useTranslations } from "next-intl";
import { useEffect, useId, useRef, useState } from "react";

export function SignInDialog() {
  const t = useTranslations("SignIn");
  const [open, setOpen] = useState(false);
  const titleId = useId();
  const emailRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) {
      return;
    }

    emailRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    document.addEventListener("keydown", onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  return (
    <>
      <button
        type="button"
        aria-label={t("open")}
        onClick={() => setOpen(true)}
        className="flex h-10 w-10 items-center justify-center rounded-full border border-black/10 text-zinc-900 hover:bg-black/5 dark:border-white/15 dark:text-zinc-50 dark:hover:bg-white/10"
      >
        <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5">
          <circle
            cx="12"
            cy="8"
            r="3.25"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          />
          <path
            d="M5.5 19.25c1.2-2.7 3.5-4 6.5-4s5.3 1.3 6.5 4"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      </button>
      {open ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <button
            type="button"
            aria-label={t("close")}
            className="absolute inset-0 bg-black/60"
            onClick={() => setOpen(false)}
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            className="relative w-full max-w-md rounded-2xl bg-white p-6 text-zinc-900 shadow-xl dark:bg-zinc-900 dark:text-zinc-50"
          >
            <h2 id={titleId} className="pr-8 text-xl font-semibold">
              {t("title")}
            </h2>
            <button
              type="button"
              aria-label={t("close")}
              onClick={() => setOpen(false)}
              className="absolute top-4 right-4 flex h-8 w-8 items-center justify-center rounded-full text-zinc-500 hover:bg-black/5 dark:hover:bg-white/10"
            >
              <svg viewBox="0 0 24 24" aria-hidden="true" className="h-4 w-4">
                <path
                  d="M6 6L18 18M18 6L6 18"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
            </button>
            <form
              className="mt-6 flex flex-col gap-4"
              onSubmit={(event) => event.preventDefault()}
            >
              <input
                ref={emailRef}
                type="email"
                name="email"
                autoComplete="email"
                placeholder={t("email")}
                aria-label={t("email")}
                className="h-11 w-full rounded-xl border border-black/10 bg-white px-4 text-sm outline-none placeholder:text-zinc-500 focus-visible:border-zinc-400 dark:border-white/15 dark:bg-black dark:text-zinc-50"
              />
              <input
                type="password"
                name="password"
                autoComplete="current-password"
                placeholder={t("password")}
                aria-label={t("password")}
                className="h-11 w-full rounded-xl border border-black/10 bg-white px-4 text-sm outline-none placeholder:text-zinc-500 focus-visible:border-zinc-400 dark:border-white/15 dark:bg-black dark:text-zinc-50"
              />
              <button
                type="button"
                className="self-start text-sm text-zinc-600 underline-offset-2 hover:underline dark:text-zinc-300"
              >
                {t("forgotPassword")}
              </button>
              <div className="flex flex-col gap-3 sm:flex-row">
                <button
                  type="submit"
                  className="h-11 flex-1 rounded-full bg-zinc-900 text-sm font-medium text-white hover:bg-zinc-700 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-200"
                >
                  {t("submit")}
                </button>
                <button
                  type="button"
                  className="h-11 flex-1 rounded-full border border-black/10 text-sm font-medium hover:bg-black/5 dark:border-white/15 dark:hover:bg-white/10"
                >
                  {t("register")}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </>
  );
}
