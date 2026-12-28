import { and, eq, ne } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { products, productTemplateSvgs } from "@/db/schema";
import { getProductById } from "@/lib/get-product";
import { productPayloadSchema } from "@/lib/product-payload";
import { requireAdmin } from "@/lib/require-admin";
import { productTemplateCopies } from "@/lib/save-product-svgs";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const access = await requireAdmin();
  if ("error" in access) {
    return access.error;
  }

  const { id } = await params;
  const product = await getProductById(id);

  if (!product) {
    return NextResponse.json({ error: "not_found" }, { status: 404 });
  }

  return NextResponse.json({ product });
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const access = await requireAdmin();
  if ("error" in access) {
    return access.error;
  }

  const { id } = await params;
  const body = await request.json().catch(() => null);
  const parsed = productPayloadSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: "invalid" }, { status: 400 });
  }

  const existing = await getProductById(id);
  if (!existing) {
    return NextResponse.json({ error: "not_found" }, { status: 404 });
  }

  const { name, sku, blankId, basePrice, status, templates } = parsed.data;
  const copies = await productTemplateCopies(blankId, templates);

  if (!copies) {
    return NextResponse.json({ error: "invalid" }, { status: 400 });
  }

  const [takenSku] = await db
    .select({ id: products.id })
    .from(products)
    .where(and(eq(products.sku, sku), ne(products.id, id)))
    .limit(1);

  if (takenSku) {
    return NextResponse.json({ error: "taken" }, { status: 409 });
  }

  try {
    await db.transaction(async (tx) => {
      await tx
        .update(products)
        .set({ name, sku, blankId, basePrice, status })
        .where(eq(products.id, id));
      await tx
        .delete(productTemplateSvgs)
        .where(eq(productTemplateSvgs.productId, id));

      if (copies.length > 0) {
        await tx.insert(productTemplateSvgs).values(
          copies.map((template) => ({
            id: crypto.randomUUID(),
            productId: id,
            templateId: template.templateId,
            svg: template.svg,
          })),
        );
      }
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    if (message.includes("unique") || message.includes("duplicate")) {
      return NextResponse.json({ error: "taken" }, { status: 409 });
    }

    throw error;
  }

  return NextResponse.json({ product: { id, name } });
}
