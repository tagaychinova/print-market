import Image from "next/image";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { AuthControls } from "@/components/AuthControls";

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

export async function SiteHeader() {
  const t = await getTranslations("Header");

  return (
    <header className="w-full bg-zinc-50 font-sans dark:bg-black">
      <div className="mx-auto flex w-full max-w-[1600px] flex-wrap items-center gap-x-4 gap-y-3 px-6 py-4">
        <Link href="/" className="flex items-center gap-4">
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
        </Link>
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
          <AuthControls />
        </div>
      </div>
    </header>
  );
}
