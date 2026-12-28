import { eq } from "drizzle-orm";
import { db } from "@/db";
import {
  blanks,
  blankTemplateSvgs,
  categorySvgTemplates,
} from "@/db/schema";

type ProductSvgInput = {
  templateId: string;
  svg: string;
};

export async function productTemplateCopies(
  blankId: string,
  submitted: ProductSvgInput[],
) {
  const [blank] = await db
    .select({
      id: blanks.id,
      categoryId: blanks.categoryId,
    })
    .from(blanks)
    .where(eq(blanks.id, blankId))
    .limit(1);

  if (!blank) {
    return null;
  }

  const categoryTemplates = await db
    .select({ id: categorySvgTemplates.id })
    .from(categorySvgTemplates)
    .where(eq(categorySvgTemplates.categoryId, blank.categoryId));

  const allowedIds = new Set(categoryTemplates.map((template) => template.id));
  const submittedById = new Map(
    submitted
      .filter((template) => allowedIds.has(template.templateId))
      .map((template) => [template.templateId, template.svg]),
  );

  const blankUploads = await db
    .select({
      templateId: blankTemplateSvgs.templateId,
      svg: blankTemplateSvgs.svg,
    })
    .from(blankTemplateSvgs)
    .where(eq(blankTemplateSvgs.blankId, blankId));

  const copies: ProductSvgInput[] = [];

  for (const template of categoryTemplates) {
    const svg =
      submittedById.get(template.id) ??
      blankUploads.find((upload) => upload.templateId === template.id)?.svg;

    if (svg) {
      copies.push({ templateId: template.id, svg });
    }
  }

  return copies;
}
