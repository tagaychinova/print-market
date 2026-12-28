import Link from "next/link";
import { PencilIcon } from "@/components/icons";
import { getAdminAccess } from "@/lib/admin-access";
import { listProducts } from "@/lib/get-product";

const statusBadges = {
  draft: {
    label: "Черновик",
    className: "bg-amber-100 text-amber-800",
  },
  published: {
    label: "Опубликовано",
    className: "bg-emerald-100 text-emerald-800",
  },
  archived: {
    label: "Архив",
    className: "bg-zinc-200 text-zinc-700",
  },
} as const;

function StatusBadge({ status }: { status: string }) {
  const badge =
    status in statusBadges
      ? statusBadges[status as keyof typeof statusBadges]
      : { label: status, className: "bg-zinc-200 text-zinc-700" };

  return (
    <span
      className={`inline-flex h-7 items-center rounded-full px-3 text-xs font-semibold ${badge.className}`}
    >
      {badge.label}
    </span>
  );
}

export default async function ProductsPage() {
  const access = await getAdminAccess();
  if (access !== "ok") {
    return null;
  }

  const products = await listProducts();

  return (
    <div className="flex w-full flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-2xl font-semibold tracking-tight">
          Каталог и зоны печати
        </h2>
        <Link
          href="/products/create"
          className="admin-primary-action inline-flex h-10 cursor-pointer items-center rounded-full bg-zinc-900 px-5 text-sm font-semibold text-white"
        >
          Добавить товар
        </Link>
      </div>
      <div className="admin-table-wrap overflow-x-auto rounded-2xl border border-black/10 dark:border-white/15">
        <table className="admin-table w-full border-collapse text-left text-sm">
          <thead>
            <tr>
              <th className="px-4 py-3 font-semibold">Название</th>
              <th className="px-4 py-3 font-semibold">Статус</th>
              <th className="px-4 py-3 font-semibold">Действие</th>
            </tr>
          </thead>
          <tbody>
            {products.length === 0 ? (
              <tr>
                <td className="px-4 py-3 text-center" colSpan={3}>
                  Таблица пуста
                </td>
              </tr>
            ) : (
              products.map((product) => (
                <tr key={product.id}>
                  <td className="px-4 py-3">{product.name}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={product.status} />
                  </td>
                  <td className="px-4 py-3">
                    <Link
                      href={`/products/edit/${product.id}`}
                      aria-label={`Изменить ${product.name}`}
                      className="admin-icon-action inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full"
                    >
                      <PencilIcon />
                    </Link>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
