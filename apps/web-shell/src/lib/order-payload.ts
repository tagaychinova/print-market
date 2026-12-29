import { z } from "zod";

const svgRootPattern = /<svg[\s>]/i;
const scriptPattern = /<script[\s>]/i;
const eventHandlerPattern = /\son[a-z]+\s*=/i;
const javascriptUrlPattern = /javascript:/i;
export const maxOrderSvgLength = 8_000_000;

export function isSafeOrderSvg(markup: string) {
  const value = markup.trim();

  return (
    value.length > 0 &&
    value.length <= maxOrderSvgLength &&
    svgRootPattern.test(value) &&
    !scriptPattern.test(value) &&
    !eventHandlerPattern.test(value) &&
    !javascriptUrlPattern.test(value)
  );
}

export const orderStatuses = [
  "draft",
  "created",
  "sent_to_print",
  "printed",
  "shipped",
  "completed",
] as const;

export const orderPayloadSchema = z.object({
  productId: z.uuid(),
  templates: z
    .array(
      z.object({
        templateId: z.uuid(),
        svg: z.string().trim().min(1).max(maxOrderSvgLength).refine(isSafeOrderSvg),
      }),
    )
    .min(1),
});
