import { notFound } from "next/navigation";
import { InventoryCreateForm } from "@/components/inventory/InventoryCreateForm";
import { getAdminAccess } from "@/lib/admin-access";
import { listCategoriesWithSizes } from "@/lib/get-category";
import { getBlankById } from "@/lib/get-blank";

export default async function InventoryEditPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const access = await getAdminAccess();
  if (access !== "ok") {
    return null;
  }

  const { id } = await params;
  const blank = await getBlankById(id);

  if (!blank) {
    notFound();
  }

  const categories = await listCategoriesWithSizes();
  const colorIds = [...new Set(blank.skus.map((item) => item.colorId))];
  const sizeIds = [...new Set(blank.skus.map((item) => item.sizeId))];

  return (
    <InventoryCreateForm
      categories={categories}
      blankId={blank.id}
      title="Редактирование болванки"
      submitLabel="Сохранить"
      initialName={blank.name}
      initialBaseSku={blank.baseSku}
      initialCategoryId={blank.categoryId}
      initialComposition={blank.composition}
      initialColorIds={colorIds}
      initialSizeIds={sizeIds}
      initialSkus={blank.skus}
      initialUploads={Object.fromEntries(
        blank.templates.map((template) => [template.templateId, template.svg]),
      )}
    />
  );
}
