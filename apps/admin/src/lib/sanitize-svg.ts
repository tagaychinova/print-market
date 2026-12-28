import { isSafeSvgMarkup } from "@/lib/svg-template";

const commentPattern = /<!--[\s\S]*?-->/g;

export function sanitizeSvg(markup: string) {
  if (typeof DOMParser === "undefined") {
    return "";
  }

  const parsed = new DOMParser().parseFromString(
    markup.replace(commentPattern, ""),
    "image/svg+xml",
  );
  if (parsed.querySelector("parsererror")) {
    return "";
  }

  const svg = parsed.querySelector("svg");
  if (!svg) {
    return "";
  }

  svg.querySelectorAll("script, foreignObject").forEach((node) => node.remove());

  const elements = [svg, ...svg.querySelectorAll("*")];
  for (const element of elements) {
    for (const attribute of [...element.attributes]) {
      const name = attribute.name.toLowerCase();
      const value = attribute.value.trim().toLowerCase();
      if (name.startsWith("on") || value.startsWith("javascript:")) {
        element.removeAttribute(attribute.name);
      }
    }
  }

  svg.setAttribute("width", "100%");
  svg.setAttribute("height", "100%");
  const sanitized = svg.outerHTML.replace(commentPattern, "");
  return isSafeSvgMarkup(sanitized) ? sanitized : "";
}

export function safeSvgHtml(markup: string) {
  return isSafeSvgMarkup(markup) ? markup : "";
}
