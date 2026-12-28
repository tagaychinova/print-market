import { asc, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import {
  categories,
  categoryColors,
  categorySizes,
  categorySvgTemplates,
} from "@/db/schema";

export async function getCategoryById(id: string) {
  if (!z.uuid().safeParse(id).success) {
    return null;
  }

  const [category] = await db
    .select({
      id: categories.id,
      name: categories.name,
    })
    .from(categories)
    .where(eq(categories.id, id))
    .limit(1);

  if (!category) {
    return null;
  }

  const colors = await db
    .select({
      id: categoryColors.id,
      name: categoryColors.name,
      code: categoryColors.code,
      hex: categoryColors.hex,
    })
    .from(categoryColors)
    .where(eq(categoryColors.categoryId, id))
    .orderBy(asc(categoryColors.sortOrder));

  const sizes = await db
    .select({
      id: categorySizes.id,
      name: categorySizes.name,
      code: categorySizes.code,
    })
    .from(categorySizes)
    .where(eq(categorySizes.categoryId, id))
    .orderBy(asc(categorySizes.sortOrder));

  const templates = await db
    .select({
      id: categorySvgTemplates.id,
      name: categorySvgTemplates.name,
      svg: categorySvgTemplates.svg,
    })
    .from(categorySvgTemplates)
    .where(eq(categorySvgTemplates.categoryId, id))
    .orderBy(asc(categorySvgTemplates.sortOrder));

  return { ...category, colors, sizes, templates };
}

export async function listCategoriesWithSizes() {
  const categoryRows = await db
    .select({
      id: categories.id,
      name: categories.name,
    })
    .from(categories)
    .orderBy(asc(categories.name));

  const colorRows = await db
    .select({
      id: categoryColors.id,
      categoryId: categoryColors.categoryId,
      name: categoryColors.name,
      code: categoryColors.code,
      hex: categoryColors.hex,
    })
    .from(categoryColors)
    .orderBy(asc(categoryColors.sortOrder));

  const sizeRows = await db
    .select({
      id: categorySizes.id,
      categoryId: categorySizes.categoryId,
      name: categorySizes.name,
      code: categorySizes.code,
    })
    .from(categorySizes)
    .orderBy(asc(categorySizes.sortOrder));

  const templateRows = await db
    .select({
      id: categorySvgTemplates.id,
      categoryId: categorySvgTemplates.categoryId,
      name: categorySvgTemplates.name,
      svg: categorySvgTemplates.svg,
    })
    .from(categorySvgTemplates)
    .orderBy(asc(categorySvgTemplates.sortOrder));

  const colorsByCategory = new Map<
    string,
    { id: string; name: string; code: string; hex: string }[]
  >();
  const sizesByCategory = new Map<
    string,
    { id: string; name: string; code: string }[]
  >();
  const templatesByCategory = new Map<
    string,
    { id: string; name: string; svg: string }[]
  >();

  for (const color of colorRows) {
    const list = colorsByCategory.get(color.categoryId) ?? [];
    list.push({
      id: color.id,
      name: color.name,
      code: color.code,
      hex: color.hex,
    });
    colorsByCategory.set(color.categoryId, list);
  }

  for (const size of sizeRows) {
    const list = sizesByCategory.get(size.categoryId) ?? [];
    list.push({ id: size.id, name: size.name, code: size.code });
    sizesByCategory.set(size.categoryId, list);
  }

  for (const template of templateRows) {
    const list = templatesByCategory.get(template.categoryId) ?? [];
    list.push({
      id: template.id,
      name: template.name,
      svg: template.svg,
    });
    templatesByCategory.set(template.categoryId, list);
  }

  return categoryRows.map((category) => ({
    id: category.id,
    name: category.name,
    colors: colorsByCategory.get(category.id) ?? [],
    sizes: sizesByCategory.get(category.id) ?? [],
    templates: templatesByCategory.get(category.id) ?? [],
  }));
}
