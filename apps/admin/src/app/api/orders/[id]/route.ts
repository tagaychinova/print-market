import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { orders } from "@/db/schema";
import { getOrderById } from "@/lib/get-order";
import { orderStatuses } from "@/lib/order-status";
import { requireAdmin } from "@/lib/require-admin";

const orderStatusSchema = z.object({
  status: z.enum(orderStatuses),
});

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const access = await requireAdmin();
  if ("error" in access) {
    return access.error;
  }

  const { id } = await params;
  const existing = await getOrderById(id);

  if (!existing) {
    return NextResponse.json({ error: "not_found" }, { status: 404 });
  }

  const body = await request.json().catch(() => null);
  const parsed = orderStatusSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: "invalid" }, { status: 400 });
  }

  await db
    .update(orders)
    .set({ status: parsed.data.status })
    .where(eq(orders.id, id));

  return NextResponse.json({ order: { id, status: parsed.data.status } });
}
