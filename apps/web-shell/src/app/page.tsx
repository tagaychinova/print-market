import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { SignInDialog } from "@/components/SignInDialog";

const title = "Print Market";
const letterColors = [
  "#EF476F",
  "#F77F00",
  "#FFD166",
  "#06D6A0",
  "#00B4D8",
  "#3A5A9B",
];

function coloredTitle(text: string) {
  return Array.from(text).map((letter, index) => {
    if (letter === " ") {
      return " ";
    }

    const color = letterColors[index % letterColors.length];

    return (
      <span key={index} style={{ color }}>
        {letter}
      </span>
    );
  });
}

export default async function Home() {
  const t = await getTranslations("Header");

  return (
    <div className="flex flex-col flex-1 items-center bg-zinc-50 font-sans dark:bg-black">
      <header className="w-full">
        <div className="mx-auto flex w-full max-w-[1600px] flex-wrap items-center gap-x-4 gap-y-3 px-6 py-4">
          <div className="flex items-center gap-4">
            <Image
              className="h-10 w-auto"
              src="/printmarket.svg"
              alt=""
              width={692}
              height={662}
              priority
            />
            <h1 className="text-3xl font-semibold tracking-tight">
              <span className="sr-only">{title}</span>
              <span aria-hidden="true">{coloredTitle(title)}</span>
            </h1>
          </div>
          <div className="ml-auto flex items-center gap-3">
            <label className="relative block">
              <span className="sr-only">{t("search")}</span>
              <svg
                viewBox="0 0 24 24"
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-zinc-500"
              >
                <circle
                  cx="11"
                  cy="11"
                  r="6.5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                />
                <path
                  d="M16 16L20 20"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
              <input
                type="search"
                placeholder={t("search")}
                className="h-10 w-44 rounded-full border border-black/10 bg-white pr-4 pl-9 text-sm text-zinc-900 outline-none placeholder:text-zinc-500 focus-visible:border-zinc-400 sm:w-72 dark:border-white/15 dark:bg-zinc-900 dark:text-zinc-50"
              />
            </label>
            <SignInDialog />
          </div>
        </div>
      </header>
      <main className="flex flex-1 w-full max-w-3xl flex-col items-center justify-between py-32 px-16 bg-white dark:bg-black sm:items-start">
        <div className="flex flex-col items-center gap-6 text-center sm:items-start sm:text-left">
          <h2 className="max-w-xs text-3xl font-semibold leading-10 tracking-tight text-black dark:text-zinc-50">
            To get started, edit the{" "}
            <code className="rounded bg-black/[.06] px-1.5 py-0.5 font-mono text-[0.9em] dark:bg-white/[.08]">
              page.tsx
            </code>{" "}
            file.
          </h2>
          <p className="max-w-md text-lg leading-8 text-zinc-600 dark:text-zinc-400">
            Looking for a starting point or more instructions? Head over to{" "}
            <a
              href="https://vercel.com/templates?framework=next.js&utm_source=create-next-app&utm_medium=appdir-template-tw&utm_campaign=create-next-app"
              className="font-medium text-zinc-950 dark:text-zinc-50"
            >
              Templates
            </a>{" "}
            or the{" "}
            <a
              href="https://nextjs.org/learn?utm_source=create-next-app&utm_medium=appdir-template-tw&utm_campaign=create-next-app"
              className="font-medium text-zinc-950 dark:text-zinc-50"
            >
              Learning
            </a>{" "}
            center.
          </p>
        </div>
        <div className="flex flex-col gap-4 text-base font-medium sm:flex-row">
          <a
            className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-foreground px-5 text-background transition-colors hover:bg-[#383838] dark:hover:bg-[#ccc] md:w-[158px]"
            href="https://vercel.com/new?utm_source=create-next-app&utm_medium=appdir-template-tw&utm_campaign=create-next-app"
            target="_blank"
            rel="noopener noreferrer"
          >
            <Image
              className="dark:invert h-[14px] w-4"
              src="/vercel.svg"
              alt="Vercel logomark"
              width={16}
              height={14}
            />
            Deploy Now
          </a>
          <a
            className="flex h-12 w-full items-center justify-center rounded-full border border-solid border-black/[.08] px-5 transition-colors hover:border-transparent hover:bg-black/[.04] dark:border-white/[.145] dark:hover:bg-[#1a1a1a] md:w-[158px]"
            href="https://nextjs.org/docs?utm_source=create-next-app&utm_medium=appdir-template-tw&utm_campaign=create-next-app"
            target="_blank"
            rel="noopener noreferrer"
          >
            Documentation
          </a>
        </div>
      </main>
    </div>
  );
}
