import { Suspense } from "react";
import { getTranslations } from "next-intl/server";
import { CatalogGrid } from "@/components/CatalogGrid";

export default async function Home() {
  const t = await getTranslations("Catalog");

  return (
    <div className="flex flex-1 flex-col bg-zinc-50 font-sans dark:bg-black">
      <main className="mx-auto flex w-full max-w-[1600px] flex-1 flex-col gap-6 px-6 py-8">
        <h2 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
          {t("title")}
        </h2>
        <Suspense
          fallback={
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              {t("loading")}
            </p>
          }
        >
          <CatalogGrid />
        </Suspense>
      </main>
    </div>
  );
}
