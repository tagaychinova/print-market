import { NextResponse } from "next/server";
import { db } from "@/db";
import { blankSkus, blanks, blankTemplateSvgs } from "@/db/schema";
import { blankPayloadSchema } from "@/lib/blank-payload";
import { listBlanks } from "@/lib/get-blank";
import { requireAdmin } from "@/lib/require-admin";

export async function GET() {
  const access = await requireAdmin();
  if ("error" in access) {
    return access.error;
  }

  const rows = await listBlanks();
  return NextResponse.json({ blanks: rows });
}

export async function POST(request: Request) {
  const access = await requireAdmin();
  if ("error" in access) {
    return access.error;
  }

  const body = await request.json().catch(() => null);
  const parsed = blankPayloadSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: "invalid" }, { status: 400 });
  }

  const { name, baseSku, categoryId, composition, skus, templates } = parsed.data;

  try {
    const [blank] = await db.transaction(async (tx) => {
      const [created] = await tx
        .insert(blanks)
        .values({ name, baseSku, categoryId, composition })
        .returning({ id: blanks.id, name: blanks.name });

      await tx.insert(blankSkus).values(
        skus.map((item) => ({
          id: item.id,
          blankId: created.id,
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
            blankId: created.id,
            templateId: template.templateId,
            svg: template.svg,
          })),
        );
      }

      return [created];
    });

    return NextResponse.json({ blank }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    if (message.includes("unique") || message.includes("duplicate")) {
      return NextResponse.json({ error: "taken" }, { status: 409 });
    }

    throw error;
  }
}
