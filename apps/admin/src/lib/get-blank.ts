import { asc, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import {
  blankSkus,
  blanks,
  blankTemplateSvgs,
  categories,
  categorySvgTemplates,
} from "@/db/schema";

export async function listBlanks() {
  return db
    .select({
      id: blanks.id,
      name: blanks.name,
      baseSku: blanks.baseSku,
      categoryName: categories.name,
    })
    .from(blanks)
    .innerJoin(categories, eq(blanks.categoryId, categories.id))
    .orderBy(asc(blanks.name));
}

export async function listBlanksForProductForm() {
  const blankRows = await db
    .select({
      id: blanks.id,
      name: blanks.name,
      baseSku: blanks.baseSku,
      categoryId: blanks.categoryId,
    })
    .from(blanks)
    .orderBy(asc(blanks.name));

  if (blankRows.length === 0) {
    return [];
  }

  const templateRows = await db
    .select({
      id: categorySvgTemplates.id,
      categoryId: categorySvgTemplates.categoryId,
      name: categorySvgTemplates.name,
      svg: categorySvgTemplates.svg,
    })
    .from(categorySvgTemplates)
    .orderBy(asc(categorySvgTemplates.sortOrder));

  const uploadRows = await db
    .select({
      blankId: blankTemplateSvgs.blankId,
      templateId: blankTemplateSvgs.templateId,
      svg: blankTemplateSvgs.svg,
    })
    .from(blankTemplateSvgs);

  const templatesByCategory = new Map<
    string,
    { id: string; name: string; svg: string }[]
  >();
  for (const template of templateRows) {
    const list = templatesByCategory.get(template.categoryId) ?? [];
    list.push({
      id: template.id,
      name: template.name,
      svg: template.svg,
    });
    templatesByCategory.set(template.categoryId, list);
  }

  const uploadsByBlank = new Map<string, Map<string, string>>();
  for (const upload of uploadRows) {
    const uploads = uploadsByBlank.get(upload.blankId) ?? new Map<string, string>();
    uploads.set(upload.templateId, upload.svg);
    uploadsByBlank.set(upload.blankId, uploads);
  }

  return blankRows.map((blank) => ({
    id: blank.id,
    name: blank.name,
    baseSku: blank.baseSku,
    templates: (templatesByCategory.get(blank.categoryId) ?? []).map(
      (template) => ({
        id: template.id,
        name: template.name,
        iconSvg: template.svg,
        uploadedSvg: uploadsByBlank.get(blank.id)?.get(template.id) ?? null,
      }),
    ),
  }));
}

export async function getBlankById(id: string) {
  if (!z.uuid().safeParse(id).success) {
    return null;
  }

  const [blank] = await db
    .select({
      id: blanks.id,
      name: blanks.name,
      baseSku: blanks.baseSku,
      categoryId: blanks.categoryId,
      composition: blanks.composition,
    })
    .from(blanks)
    .where(eq(blanks.id, id))
    .limit(1);

  if (!blank) {
    return null;
  }

  const skus = await db
    .select({
      id: blankSkus.id,
      colorId: blankSkus.colorId,
      sizeId: blankSkus.sizeId,
      sku: blankSkus.sku,
      initialStock: blankSkus.initialStock,
      threshold: blankSkus.threshold,
      weight: blankSkus.weight,
    })
    .from(blankSkus)
    .where(eq(blankSkus.blankId, id));

  const templates = await db
    .select({
      templateId: blankTemplateSvgs.templateId,
      svg: blankTemplateSvgs.svg,
    })
    .from(blankTemplateSvgs)
    .where(eq(blankTemplateSvgs.blankId, id));

  return { ...blank, skus, templates };
}
