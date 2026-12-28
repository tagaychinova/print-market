import { notFound } from "next/navigation";
import { CategoryForm } from "@/components/category/CategoryForm";
import { getAdminAccess } from "@/lib/admin-access";
import { getCategoryById } from "@/lib/get-category";

export default async function CategoryEditPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const access = await getAdminAccess();
  if (access !== "ok") {
    return null;
  }

  const { id } = await params;
  const category = await getCategoryById(id);

  if (!category) {
    notFound();
  }

  return (
    <CategoryForm
      title="Редактирование категории"
      categoryId={category.id}
      initialName={category.name}
      initialColors={category.colors}
      initialSizes={category.sizes}
      initialTemplates={category.templates}
    />
  );
}
