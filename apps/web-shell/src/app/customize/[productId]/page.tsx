import { Suspense } from "react";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { ProductCustomizer } from "@/components/ProductCustomizer";
import { getPublishedProduct } from "@/lib/get-product";

async function CustomizeProduct({
  params,
}: {
  params: Promise<{ productId: string }>;
}) {
  await connection();
  const { productId } = await params;
  const product = await getPublishedProduct(productId);

  if (!product) {
    notFound();
  }

  return <ProductCustomizer product={product} />;
}

export default function CustomizePage({
  params,
}: {
  params: Promise<{ productId: string }>;
}) {
  return (
    <Suspense
      fallback={
        <p className="px-6 py-8 text-sm text-zinc-600 dark:text-zinc-400">
          Загружаем конструктор
        </p>
      }
    >
      <CustomizeProduct params={params} />
    </Suspense>
  );
}
