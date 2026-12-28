import { z } from "zod";
import { isSafeSvgMarkup, maxSvgTemplateLength } from "@/lib/svg-template";

const pricePattern = /^\d+(\.\d+)?$/;

export const productStatuses = ["draft", "published", "archived"] as const;

export const productPayloadSchema = z.object({
  name: z.string().trim().min(1).max(50),
  sku: z.string().trim().min(1).max(50),
  blankId: z.uuid(),
  basePrice: z.string().trim().regex(pricePattern),
  status: z.enum(productStatuses),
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
