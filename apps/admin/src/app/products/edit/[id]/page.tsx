import { notFound } from "next/navigation";
import { ProductForm } from "@/components/product/ProductForm";
import { getAdminAccess } from "@/lib/admin-access";
import { listBlanksForProductForm } from "@/lib/get-blank";
import { getProductById } from "@/lib/get-product";

export default async function ProductEditPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const access = await getAdminAccess();
  if (access !== "ok") {
    return null;
  }

  const { id } = await params;
  const product = await getProductById(id);

  if (!product) {
    notFound();
  }

  const blanks = await listBlanksForProductForm();
  const blank = blanks.find((item) => item.id === product.blankId);
  const productSvgs = Object.fromEntries(
    product.templates.map((template) => [template.templateId, template.svg]),
  );
  const initialTemplateSvgs = Object.fromEntries(
    (blank?.templates ?? [])
      .map((template) => [
        template.id,
        productSvgs[template.id] ?? template.uploadedSvg,
      ])
      .filter((entry): entry is [string, string] => Boolean(entry[1])),
  );

  return (
    <ProductForm
      productId={product.id}
      title="Редактирование товара"
      submitLabel="Сохранить"
      blanks={blanks}
      initialName={product.name}
      initialSku={product.sku}
      initialBlankId={product.blankId}
      initialPrice={product.basePrice}
      initialStatus={product.status}
      initialTemplateSvgs={initialTemplateSvgs}
    />
  );
}
