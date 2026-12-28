import { asc } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import {
  categories,
  categoryColors,
  categorySizes,
  categorySvgTemplates,
} from "@/db/schema";
import { categoryPayloadSchema } from "@/lib/category-payload";
import { requireAdmin } from "@/lib/require-admin";

export async function GET() {
  const access = await requireAdmin();
  if ("error" in access) {
    return access.error;
  }

  const rows = await db
    .select({
      id: categories.id,
      name: categories.name,
    })
    .from(categories)
    .orderBy(asc(categories.name));

  return NextResponse.json({ categories: rows });
}

export async function POST(request: Request) {
  const access = await requireAdmin();
  if ("error" in access) {
    return access.error;
  }

  const body = await request.json().catch(() => null);
  const parsed = categoryPayloadSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: "invalid" }, { status: 400 });
  }

  const { name, colors, sizes, templates } = parsed.data;

  try {
    const [category] = await db.transaction(async (tx) => {
      const [created] = await tx
        .insert(categories)
        .values({ name })
        .returning({ id: categories.id, name: categories.name });

      if (colors.length > 0) {
        await tx.insert(categoryColors).values(
          colors.map((color, index) => ({
            id: color.id,
            categoryId: created.id,
            name: color.name,
            code: color.code,
            hex: color.hex.toUpperCase(),
            sortOrder: index,
          })),
        );
      }

      if (sizes.length > 0) {
        await tx.insert(categorySizes).values(
          sizes.map((size, index) => ({
            id: size.id,
            categoryId: created.id,
            name: size.name,
            code: size.code,
            sortOrder: index,
          })),
        );
      }

      if (templates.length > 0) {
        await tx.insert(categorySvgTemplates).values(
          templates.map((template, index) => ({
            id: template.id,
            categoryId: created.id,
            name: template.name,
            svg: template.svg,
            sortOrder: index,
          })),
        );
      }

      return [created];
    });

    return NextResponse.json({ category }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    if (message.includes("categories_name_unique") || message.includes("duplicate")) {
      return NextResponse.json({ error: "taken" }, { status: 409 });
    }

    throw error;
  }
}
