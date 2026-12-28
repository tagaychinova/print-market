import { ProductForm } from "@/components/product/ProductForm";
import { getAdminAccess } from "@/lib/admin-access";
import { listBlanksForProductForm } from "@/lib/get-blank";

export default async function ProductCreatePage() {
  const access = await getAdminAccess();
  if (access !== "ok") {
    return null;
  }

  const blanks = await listBlanksForProductForm();

  return <ProductForm blanks={blanks} />;
}
