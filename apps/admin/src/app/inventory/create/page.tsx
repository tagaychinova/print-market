import { InventoryCreateForm } from "@/components/inventory/InventoryCreateForm";
import { getAdminAccess } from "@/lib/admin-access";
import { listCategoriesWithSizes } from "@/lib/get-category";

export default async function InventoryCreatePage() {
  const access = await getAdminAccess();
  if (access !== "ok") {
    return null;
  }

  const categories = await listCategoriesWithSizes();

  return <InventoryCreateForm categories={categories} />;
}
