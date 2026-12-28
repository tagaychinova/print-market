import { and, eq, ne } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import {
  categories,
  categoryColors,
  categorySizes,
  categorySvgTemplates,
} from "@/db/schema";
import { categoryPayloadSchema } from "@/lib/category-payload";
import { getCategoryById } from "@/lib/get-category";
import { requireAdmin } from "@/lib/require-admin";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const access = await requireAdmin();
  if ("error" in access) {
    return access.error;
  }

  const { id } = await params;
  const category = await getCategoryById(id);

  if (!category) {
    return NextResponse.json({ error: "not_found" }, { status: 404 });
  }

  return NextResponse.json({ category });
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
  const parsed = categoryPayloadSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: "invalid" }, { status: 400 });
  }

  const existing = await getCategoryById(id);
  if (!existing) {
    return NextResponse.json({ error: "not_found" }, { status: 404 });
  }

  const { name, colors, sizes, templates } = parsed.data;
  const [taken] = await db
    .select({ id: categories.id })
    .from(categories)
    .where(and(eq(categories.name, name), ne(categories.id, id)))
    .limit(1);

  if (taken) {
    return NextResponse.json({ error: "taken" }, { status: 409 });
  }

  await db.transaction(async (tx) => {
    await tx.update(categories).set({ name }).where(eq(categories.id, id));
    await tx.delete(categoryColors).where(eq(categoryColors.categoryId, id));
    await tx.delete(categorySizes).where(eq(categorySizes.categoryId, id));
    await tx
      .delete(categorySvgTemplates)
      .where(eq(categorySvgTemplates.categoryId, id));

    if (colors.length > 0) {
      await tx.insert(categoryColors).values(
        colors.map((color, index) => ({
          id: color.id,
          categoryId: id,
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
          categoryId: id,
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
          categoryId: id,
          name: template.name,
          svg: template.svg,
          sortOrder: index,
        })),
      );
    }
  });

  return NextResponse.json({ category: { id, name } });
}
