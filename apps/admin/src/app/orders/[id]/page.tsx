import { notFound } from "next/navigation";
import { OrderDetail } from "@/components/order/OrderDetail";
import { getAdminAccess } from "@/lib/admin-access";
import { getOrderById } from "@/lib/get-order";

export default async function OrderPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const access = await getAdminAccess();
  if (access !== "ok") {
    return null;
  }

  const { id } = await params;
  const order = await getOrderById(id);

  if (!order) {
    notFound();
  }

  return (
    <OrderDetail
      order={{
        id: order.id,
        name: order.name,
        status: order.status,
        createdAt: order.createdAt.toISOString(),
        userLogin: order.userLogin,
        templates: order.templates,
      }}
    />
  );
}
