import Link from "next/link";
import { connection } from "next/server";
import { getTranslations } from "next-intl/server";
import { listPublishedCatalog } from "@/lib/get-catalog";
import { safeSvgHtml } from "@/lib/svg-markup";

function formatPrice(price: string) {
  const value = Number(price);
  return new Intl.NumberFormat("ru-RU", {
    style: "currency",
    currency: "RUB",
    maximumFractionDigits: value % 1 === 0 ? 0 : 2,
  }).format(value);
}

function uniqueSvgIds(markup: string, productId: string) {
  return markup
    .replaceAll(/\sid="([^"]+)"/g, ` id="$1-${productId}"`)
    .replaceAll(/url\(#([^)]+)\)/g, `url(#$1-${productId})`);
}

function catalogPreviewSvg(markup: string, productId: string) {
  return uniqueSvgIds(
    markup.replace(/<g id="print-area"[\s\S]*?<\/g>/g, ""),
    productId,
  );
}

export async function CatalogGrid() {
  await connection();
  const t = await getTranslations("Catalog");
  const products = await listPublishedCatalog();

  if (products.length === 0) {
    return (
      <p className="text-sm text-zinc-600 dark:text-zinc-400">{t("empty")}</p>
    );
  }

  return (
    <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {products.map((product) => {
        const preview = product.previewSvg
          ? catalogPreviewSvg(safeSvgHtml(product.previewSvg), product.id)
          : "";

        return (
          <li key={product.id}>
            <Link
              href={`/customize/${product.id}`}
              className="flex h-full cursor-pointer flex-col overflow-hidden rounded-2xl border border-black/10 bg-white no-underline dark:border-white/15 dark:bg-zinc-900"
            >
              <div className="catalog-preview flex aspect-square items-center justify-center bg-zinc-50 p-6 dark:bg-black">
                {preview ? (
                  <div
                    className="h-full w-full"
                    aria-hidden="true"
                    dangerouslySetInnerHTML={{ __html: preview }}
                  />
                ) : (
                  <span className="text-sm text-zinc-500">{t("noPreview")}</span>
                )}
              </div>
              <div className="flex flex-1 flex-col gap-1 px-4 py-4">
                <p className="text-base font-semibold text-zinc-900 dark:text-zinc-50">
                  {product.name}
                </p>
                <p className="text-sm text-zinc-600 dark:text-zinc-400">
                  {formatPrice(product.price)}
                </p>
              </div>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
