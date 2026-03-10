export function normalizeDocSourcePath(input) {
  return String(input || "").replace(/\\/g, "/");
}

export function stripDocSourceExtension(input) {
  return normalizeDocSourcePath(input).replace(/\.(?:md|mdx)$/iu, "");
}

export function toCanonicalDocRelativePath(input) {
  return `${stripDocSourceExtension(input)}.md`;
}

export function hasSupportedDocSourceExtension(input) {
  return /\.(?:md|mdx)$/iu.test(normalizeDocSourcePath(input));
}
