import { z } from "zod";
import { isSafeSvgMarkup, maxSvgTemplateLength } from "@/lib/svg-template";

const numberPattern = /^\d+(\.\d+)?$/;

export const blankPayloadSchema = z.object({
  name: z.string().trim().min(1).max(50),
  baseSku: z.string().trim().min(1).max(50),
  categoryId: z.uuid(),
  composition: z.string().trim().max(50),
  skus: z
    .array(
      z.object({
        id: z.uuid(),
        colorId: z.uuid(),
        sizeId: z.uuid(),
        sku: z.string().trim().min(1).max(80),
        initialStock: z.string().trim().regex(numberPattern),
        threshold: z.string().trim().regex(numberPattern),
        weight: z.string().trim().regex(numberPattern),
      }),
    )
    .min(1),
  templates: z.array(
    z.object({
      templateId: z.uuid(),
      svg: z
        .string()
        .trim()
        .min(1)
        .max(maxSvgTemplateLength)
        .refine(isSafeSvgMarkup),
    }),
  ),
});
