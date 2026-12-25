"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { signIn } from "next-auth/react";
import { useTranslations } from "next-intl";
import { useEffect, useId, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Dialog } from "@/components/Dialog";

type SignInValues = {
  email: string;
  password: string;
};

export function SignInDialog() {
  const t = useTranslations("SignIn");
  const [open, setOpen] = useState(false);
  const [formError, setFormError] = useState("");
  const emailErrorId = useId();
  const passwordHintId = useId();
  const passwordErrorId = useId();

  const schema = useMemo(
    () =>
      z.object({
        email: z
          .string()
          .trim()
          .min(1, t("emailRequired"))
          .pipe(z.email(t("emailInvalid"))),
        password: z
          .string()
          .min(1, t("passwordRequired"))
          .min(8, t("passwordTooShort"))
          .regex(/\p{L}/u, t("passwordNeedLetter"))
          .regex(/\d/, t("passwordNeedDigit")),
      }),
    [t],
  );

  const {
    register,
    handleSubmit,
    reset,
    setFocus,
    formState: { errors },
  } = useForm<SignInValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: "", password: "" },
  });

  function closeDialog() {
    setOpen(false);
    setFormError("");
    reset();
  }

  async function signInWithCredentials(values: SignInValues) {
    const result = await signIn("credentials", {
      email: values.email,
      password: values.password,
      redirect: false,
    });

    if (!result || result.error) {
      setFormError(t("invalidCredentials"));
      return;
    }

    closeDialog();
  }

  const submitForm = handleSubmit(async (values) => {
    setFormError("");
    await signInWithCredentials(values);
  });

  const registerForm = handleSubmit(async (values) => {
    setFormError("");
    const response = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        login: values.email,
        password: values.password,
      }),
    });

    if (response.status === 409) {
      setFormError(t("loginTaken"));
      return;
    }
    if (!response.ok) {
      setFormError(t("requestFailed"));
      return;
    }

    await signInWithCredentials(values);
  });

  useEffect(() => {
    if (!open) {
      return;
    }

    setFocus("email");
  }, [open, setFocus]);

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
      <Dialog
        open={open}
        title={t("title")}
        closeLabel={t("close")}
        onClose={closeDialog}
      >
        <form
          className="mt-6 flex flex-col gap-4"
          noValidate
          onSubmit={submitForm}
        >
          <div className="flex flex-col gap-1.5">
            <input
              type="email"
              autoComplete="email"
              placeholder={t("email")}
              aria-label={t("email")}
              aria-invalid={errors.email ? true : undefined}
              aria-describedby={errors.email ? emailErrorId : undefined}
              className="h-11 w-full rounded-xl border border-white/15 bg-zinc-950 px-4 text-sm text-zinc-50 outline-none placeholder:text-zinc-400 focus-visible:border-zinc-400"
              {...register("email")}
            />
            {errors.email?.message ? (
              <p id={emailErrorId} className="text-sm text-red-400">
                {errors.email.message}
              </p>
            ) : null}
          </div>
          <div className="flex flex-col gap-1.5">
            <input
              type="password"
              autoComplete="current-password"
              placeholder={t("password")}
              aria-label={t("password")}
              aria-invalid={errors.password ? true : undefined}
              aria-describedby={
                errors.password
                  ? `${passwordHintId} ${passwordErrorId}`
                  : passwordHintId
              }
              className="h-11 w-full rounded-xl border border-white/15 bg-zinc-950 px-4 text-sm text-zinc-50 outline-none placeholder:text-zinc-400 focus-visible:border-zinc-400"
              {...register("password")}
            />
            <p id={passwordHintId} className="text-sm text-zinc-400">
              {t("passwordHint")}
            </p>
            {errors.password?.message ? (
              <p id={passwordErrorId} className="text-sm text-red-400">
                {errors.password.message}
              </p>
            ) : null}
          </div>
          <button
            type="button"
            className="self-start text-sm text-zinc-300 underline-offset-2 hover:underline"
          >
            {t("forgotPassword")}
          </button>
          {formError ? (
            <p className="text-sm text-red-400">{formError}</p>
          ) : null}
          <div className="flex flex-col gap-3 sm:flex-row">
            <button
              type="submit"
              className="h-11 flex-1 rounded-full bg-white text-sm font-medium text-zinc-900 hover:bg-zinc-200"
            >
              {t("submit")}
            </button>
            <button
              type="button"
              className="h-11 flex-1 rounded-full border border-white/15 text-sm font-medium hover:bg-white/10"
              onClick={registerForm}
            >
              {t("register")}
            </button>
          </div>
        </form>
      </Dialog>
    </>
  );
}
