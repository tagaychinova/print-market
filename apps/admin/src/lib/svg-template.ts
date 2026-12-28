const svgRootPattern = /<svg[\s>]/i;
const scriptPattern = /<script[\s>]/i;
const eventHandlerPattern = /\son[a-z]+\s*=/i;
const javascriptUrlPattern = /javascript:/i;

export const maxSvgTemplateLength = 500_000;

export function isSafeSvgMarkup(markup: string) {
  const value = markup.trim();

  return (
    value.length > 0 &&
    value.length <= maxSvgTemplateLength &&
    svgRootPattern.test(value) &&
    !scriptPattern.test(value) &&
    !eventHandlerPattern.test(value) &&
    !javascriptUrlPattern.test(value)
  );
}
