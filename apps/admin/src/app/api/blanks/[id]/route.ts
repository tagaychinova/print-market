import { and, eq, ne } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { blankSkus, blanks, blankTemplateSvgs } from "@/db/schema";
import { blankPayloadSchema } from "@/lib/blank-payload";
import { getBlankById } from "@/lib/get-blank";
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
  const blank = await getBlankById(id);

  if (!blank) {
    return NextResponse.json({ error: "not_found" }, { status: 404 });
  }

  return NextResponse.json({ blank });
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
  const parsed = blankPayloadSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: "invalid" }, { status: 400 });
  }

  const existing = await getBlankById(id);
  if (!existing) {
    return NextResponse.json({ error: "not_found" }, { status: 404 });
  }

  const { name, baseSku, categoryId, composition, skus, templates } = parsed.data;
  const [takenSku] = await db
    .select({ id: blanks.id })
    .from(blanks)
    .where(and(eq(blanks.baseSku, baseSku), ne(blanks.id, id)))
    .limit(1);

  if (takenSku) {
    return NextResponse.json({ error: "taken" }, { status: 409 });
  }

  try {
    await db.transaction(async (tx) => {
      await tx
        .update(blanks)
        .set({ name, baseSku, categoryId, composition })
        .where(eq(blanks.id, id));
      await tx.delete(blankSkus).where(eq(blankSkus.blankId, id));
      await tx.delete(blankTemplateSvgs).where(eq(blankTemplateSvgs.blankId, id));

      await tx.insert(blankSkus).values(
        skus.map((item) => ({
          id: item.id,
          blankId: id,
          colorId: item.colorId,
          sizeId: item.sizeId,
          sku: item.sku,
          initialStock: item.initialStock,
          threshold: item.threshold,
          weight: item.weight,
        })),
      );

      if (templates.length > 0) {
        await tx.insert(blankTemplateSvgs).values(
          templates.map((template) => ({
            id: crypto.randomUUID(),
            blankId: id,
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

  return NextResponse.json({ blank: { id, name } });
}
