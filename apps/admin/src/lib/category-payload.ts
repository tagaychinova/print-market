import { z } from "zod";
import { isSafeSvgMarkup, maxSvgTemplateLength } from "@/lib/svg-template";

const hexPattern = /^[0-9A-Fa-f]{6}$/;
const sizeCodePattern = /^[^А-Яа-яЁё]+$/;

export const categoryPayloadSchema = z.object({
  name: z.string().trim().min(1).max(50),
  colors: z.array(
    z.object({
      id: z.uuid(),
      name: z.string().trim().min(1).max(30),
      code: z.string().trim().min(1).max(30),
      hex: z.string().trim().regex(hexPattern),
    }),
  ),
  sizes: z.array(
    z.object({
      id: z.uuid(),
      name: z.string().trim().min(1).max(30),
      code: z.string().trim().min(1).max(30).regex(sizeCodePattern),
    }),
  ),
  templates: z.array(
    z.object({
      id: z.uuid(),
      name: z.string().trim().min(1).max(50),
      svg: z
        .string()
        .trim()
        .min(1)
        .max(maxSvgTemplateLength)
        .refine(isSafeSvgMarkup),
    }),
  ),
});
