import { NextResponse } from "next/server";
import { db } from "@/db";
import { products, productTemplateSvgs } from "@/db/schema";
import { listProducts } from "@/lib/get-product";
import { productPayloadSchema } from "@/lib/product-payload";
import { requireAdmin } from "@/lib/require-admin";
import { productTemplateCopies } from "@/lib/save-product-svgs";

export async function GET() {
  const access = await requireAdmin();
  if ("error" in access) {
    return access.error;
  }

  const rows = await listProducts();
  return NextResponse.json({ products: rows });
}

export async function POST(request: Request) {
  const access = await requireAdmin();
  if ("error" in access) {
    return access.error;
  }

  const body = await request.json().catch(() => null);
  const parsed = productPayloadSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: "invalid" }, { status: 400 });
  }

  const { name, sku, blankId, basePrice, status, templates } = parsed.data;
  const copies = await productTemplateCopies(blankId, templates);

  if (!copies) {
    return NextResponse.json({ error: "invalid" }, { status: 400 });
  }

  try {
    const [product] = await db.transaction(async (tx) => {
      const [created] = await tx
        .insert(products)
        .values({ name, sku, blankId, basePrice, status })
        .returning({ id: products.id, name: products.name });

      if (copies.length > 0) {
        await tx.insert(productTemplateSvgs).values(
          copies.map((template) => ({
            id: crypto.randomUUID(),
            productId: created.id,
            templateId: template.templateId,
            svg: template.svg,
          })),
        );
      }

      return [created];
    });

    return NextResponse.json({ product }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    if (message.includes("unique") || message.includes("duplicate")) {
      return NextResponse.json({ error: "taken" }, { status: 409 });
    }

    throw error;
  }
}
