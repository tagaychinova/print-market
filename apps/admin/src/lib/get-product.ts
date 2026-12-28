import { asc, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { products, productTemplateSvgs } from "@/db/schema";

export type ProductDetails = {
  id: string;
  name: string;
  sku: string;
  blankId: string;
  basePrice: string;
  status: string;
  templates: { templateId: string; svg: string }[];
};

export async function listProducts() {
  return db
    .select({
      id: products.id,
      name: products.name,
      status: products.status,
    })
    .from(products)
    .orderBy(asc(products.name));
}

export async function getProductById(id: string): Promise<ProductDetails | null> {
  if (!z.uuid().safeParse(id).success) {
    return null;
  }

  const [product] = await db
    .select({
      id: products.id,
      name: products.name,
      sku: products.sku,
      blankId: products.blankId,
      basePrice: products.basePrice,
      status: products.status,
    })
    .from(products)
    .where(eq(products.id, id))
    .limit(1);

  if (!product) {
    return null;
  }

  const templates = await db
    .select({
      templateId: productTemplateSvgs.templateId,
      svg: productTemplateSvgs.svg,
    })
    .from(productTemplateSvgs)
    .where(eq(productTemplateSvgs.productId, id));

  return { ...product, templates };
}
