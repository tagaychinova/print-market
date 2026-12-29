import { and, asc, eq } from "drizzle-orm";
import { db } from "@/db";
import {
  blanks,
  categories,
  categorySvgTemplates,
  products,
  productTemplateSvgs,
} from "@/db/schema";

export type CatalogProduct = {
  id: string;
  name: string;
  price: string;
  previewSvg: string | null;
};

export async function listPublishedCatalog(): Promise<CatalogProduct[]> {
  const rows = await db
    .select({
      id: products.id,
      name: products.name,
      price: products.basePrice,
      previewSvg: productTemplateSvgs.svg,
      sortOrder: categorySvgTemplates.sortOrder,
    })
    .from(products)
    .innerJoin(blanks, eq(products.blankId, blanks.id))
    .innerJoin(categories, eq(blanks.categoryId, categories.id))
    .leftJoin(
      productTemplateSvgs,
      eq(productTemplateSvgs.productId, products.id),
    )
    .leftJoin(
      categorySvgTemplates,
      and(
        eq(categorySvgTemplates.id, productTemplateSvgs.templateId),
        eq(categorySvgTemplates.categoryId, categories.id),
      ),
    )
    .where(eq(products.status, "published"))
    .orderBy(asc(products.name), asc(categorySvgTemplates.sortOrder));

  const catalog = new Map<string, CatalogProduct>();

  for (const row of rows) {
    if (catalog.has(row.id)) {
      continue;
    }

    catalog.set(row.id, {
      id: row.id,
      name: row.name,
      price: row.price,
      previewSvg: row.previewSvg,
    });
  }

  return [...catalog.values()];
}
