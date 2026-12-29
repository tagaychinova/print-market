import { asc, desc, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { authUsers, categorySvgTemplates, orders, orderTemplateSvgs } from "@/db/schema";

export async function listOrders() {
  return db
    .select({
      id: orders.id,
      name: orders.name,
      status: orders.status,
      createdAt: orders.createdAt,
      userLogin: authUsers.login,
    })
    .from(orders)
    .innerJoin(authUsers, eq(orders.userId, authUsers.id))
    .orderBy(desc(orders.createdAt));
}

export type OrderDetails = {
  id: string;
  name: string;
  status: string;
  createdAt: Date;
  userLogin: string;
  templates: { templateId: string; name: string; svg: string }[];
};

export async function getOrderById(id: string): Promise<OrderDetails | null> {
  if (!z.uuid().safeParse(id).success) {
    return null;
  }

  const [order] = await db
    .select({
      id: orders.id,
      name: orders.name,
      status: orders.status,
      createdAt: orders.createdAt,
      userLogin: authUsers.login,
    })
    .from(orders)
    .innerJoin(authUsers, eq(orders.userId, authUsers.id))
    .where(eq(orders.id, id))
    .limit(1);

  if (!order) {
    return null;
  }

  const templates = await db
    .select({
      templateId: orderTemplateSvgs.templateId,
      name: categorySvgTemplates.name,
      svg: orderTemplateSvgs.svg,
      sortOrder: categorySvgTemplates.sortOrder,
    })
    .from(orderTemplateSvgs)
    .leftJoin(
      categorySvgTemplates,
      eq(categorySvgTemplates.id, orderTemplateSvgs.templateId),
    )
    .where(eq(orderTemplateSvgs.orderId, id))
    .orderBy(asc(categorySvgTemplates.sortOrder));

  return {
    ...order,
    templates: templates.map((template) => ({
      templateId: template.templateId,
      name: template.name ?? "Лекало",
      svg: template.svg,
    })),
  };
}
