import { randomUUID } from "node:crypto";
import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { db } from "@/db";
import {
  orderTemplateSvgs,
  orders,
  products,
  productTemplateSvgs,
} from "@/db/schema";
import { orderPayloadSchema } from "@/lib/order-payload";

export async function POST(request: Request) {
  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const parsed = orderPayloadSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: "invalid" }, { status: 400 });
  }

  const { productId, templates } = parsed.data;
  const [product] = await db
    .select({
      id: products.id,
      name: products.name,
    })
    .from(products)
    .where(and(eq(products.id, productId), eq(products.status, "published")))
    .limit(1);

  if (!product) {
    return NextResponse.json({ error: "not_found" }, { status: 404 });
  }

  const productTemplates = await db
    .select({ templateId: productTemplateSvgs.templateId })
    .from(productTemplateSvgs)
    .where(eq(productTemplateSvgs.productId, productId));
  const allowedTemplateIds = new Set(
    productTemplates.map((template) => template.templateId),
  );
  const submittedTemplateIds = new Set(
    templates.map((template) => template.templateId),
  );

  if (
    submittedTemplateIds.size !== templates.length ||
    submittedTemplateIds.size !== allowedTemplateIds.size ||
    templates.some((template) => !allowedTemplateIds.has(template.templateId))
  ) {
    return NextResponse.json({ error: "invalid" }, { status: 400 });
  }

  const orderId = randomUUID();

  await db.transaction(async (tx) => {
    await tx.insert(orders).values({
      id: orderId,
      userId: session.user.id,
      productId: product.id,
      name: product.name,
      status: "created",
    });
    await tx.insert(orderTemplateSvgs).values(
      templates.map((template) => ({
        id: randomUUID(),
        orderId,
        templateId: template.templateId,
        svg: template.svg.trim(),
      })),
    );
  });

  return NextResponse.json({ id: orderId }, { status: 201 });
}
