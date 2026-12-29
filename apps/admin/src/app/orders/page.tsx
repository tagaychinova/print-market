import Link from "next/link";
import { PencilIcon } from "@/components/icons";
import { getAdminAccess } from "@/lib/admin-access";
import { listOrders } from "@/lib/get-order";
import { orderStatusLabels } from "@/lib/order-status";

function formatCreatedAt(value: Date) {
  return new Intl.DateTimeFormat("ru-RU", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(value);
}

function StatusBadge({ status }: { status: string }) {
  const badge =
    status in orderStatusLabels
      ? orderStatusLabels[status as keyof typeof orderStatusLabels]
      : { label: status, className: "bg-zinc-200 text-zinc-700" };

  return (
    <span
      className={`inline-flex h-7 items-center rounded-full px-3 text-xs font-semibold ${badge.className}`}
    >
      {badge.label}
    </span>
  );
}

export default async function OrdersPage() {
  const access = await getAdminAccess();
  if (access !== "ok") {
    return null;
  }

  const orderRows = await listOrders();

  return (
    <div className="flex w-full flex-col gap-6">
      <h2 className="text-2xl font-semibold tracking-tight">Заказы и печать</h2>
      <div className="admin-table-wrap overflow-x-auto rounded-2xl border border-black/10 dark:border-white/15">
        <table className="admin-table w-full border-collapse text-left text-sm">
          <thead>
            <tr>
              <th className="px-4 py-3 font-semibold">Название</th>
              <th className="px-4 py-3 font-semibold">Статус</th>
              <th className="px-4 py-3 font-semibold">Дата создания</th>
              <th className="px-4 py-3 font-semibold">Пользователь</th>
              <th className="px-4 py-3 font-semibold">Действие</th>
            </tr>
          </thead>
          <tbody>
            {orderRows.length === 0 ? (
              <tr>
                <td className="px-4 py-3 text-center" colSpan={5}>
                  Таблица пуста
                </td>
              </tr>
            ) : (
              orderRows.map((order) => (
                <tr key={order.id}>
                  <td className="px-4 py-3">
                    <Link href={`/orders/${order.id}`}>{order.name}</Link>
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={order.status} />
                  </td>
                  <td className="px-4 py-3">{formatCreatedAt(order.createdAt)}</td>
                  <td className="px-4 py-3">{order.userLogin}</td>
                  <td className="px-4 py-3">
                    <Link
                      href={`/orders/${order.id}`}
                      aria-label={`Открыть заказ ${order.name}`}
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
