import { and, asc, eq } from "drizzle-orm";
import { db } from "@/db";
import {
  blanks,
  categorySvgTemplates,
  products,
  productTemplateSvgs,
} from "@/db/schema";

const uuidPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export type CustomizerTemplate = {
  id: string;
  name: string;
  svg: string;
};

export type CustomizerProduct = {
  id: string;
  name: string;
  price: string;
  templates: CustomizerTemplate[];
};

export async function getPublishedProduct(
  id: string,
): Promise<CustomizerProduct | null> {
  if (!uuidPattern.test(id)) {
    return null;
  }

  const [product] = await db
    .select({
      id: products.id,
      name: products.name,
      price: products.basePrice,
    })
    .from(products)
    .where(and(eq(products.id, id), eq(products.status, "published")))
    .limit(1);

  if (!product) {
    return null;
  }

  const templates = await db
    .select({
      id: categorySvgTemplates.id,
      name: categorySvgTemplates.name,
      svg: productTemplateSvgs.svg,
    })
    .from(productTemplateSvgs)
    .innerJoin(
      categorySvgTemplates,
      eq(categorySvgTemplates.id, productTemplateSvgs.templateId),
    )
    .innerJoin(products, eq(products.id, productTemplateSvgs.productId))
    .innerJoin(blanks, eq(blanks.id, products.blankId))
    .where(
      and(
        eq(productTemplateSvgs.productId, id),
        eq(categorySvgTemplates.categoryId, blanks.categoryId),
      ),
    )
    .orderBy(asc(categorySvgTemplates.sortOrder));

  return { ...product, templates };
}
