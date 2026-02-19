import path from "node:path";
import { normalizePathSlashes, stripLeadingSlashes, trimSlashes } from "./path-utils";
import { withLocalePrefix, type Locale } from "./i18n";

const featuredGeneratedShaderDocPattern =
  /^generated\/[^/]+\/code\/URP\/Shaders\/(?:Lit|Unlit|ComplexLit|SimpleLit|BakedLit)\.shader\.md$/i;

export function toRoutePath(relativePath: string): string {
  const normalized = normalizePathSlashes(relativePath).replace(/\.md$/i, "");
  if (normalized.toLowerCase() === "index") {
    return "/";
  }
  if (normalized.toLowerCase().endsWith("/index")) {
    return `/${normalized.slice(0, -"/index".length)}/`;
  }
  return `/${normalized}`;
}

export function routePathToSlug(routePath: string): string {
  if (routePath === "/") {
    return "";
  }

  return trimSlashes(routePath);
}

export function isExternalHref(value: string): boolean {
  const normalized = value.toLowerCase();
  return (
    normalized.startsWith("http://") ||
    normalized.startsWith("https://") ||
    normalized.startsWith("//") ||
    normalized.startsWith("mailto:") ||
    normalized.startsWith("tel:")
  );
}

export function rewriteMarkdownHref(
  href: string,
  currentDocRelativePath: string,
  locale: Locale = "ko",
): string {
  const raw = String(href || "").trim();
  if (!raw || raw.startsWith("#") || isExternalHref(raw) || raw.startsWith("javascript:")) {
    return href;
  }

  const hashIndex = raw.indexOf("#");
  const hash = hashIndex >= 0 ? raw.slice(hashIndex) : "";
  const pathPart = hashIndex >= 0 ? raw.slice(0, hashIndex) : raw;

  let candidateRelativePath = "";
  let wasBookPrefixed = false;

  if (pathPart.startsWith("/book/")) {
    candidateRelativePath = pathPart.slice("/book/".length);
    wasBookPrefixed = true;
  } else if (pathPart.startsWith("book/")) {
    candidateRelativePath = pathPart.slice("book/".length);
    wasBookPrefixed = true;
  } else if (pathPart.startsWith("/")) {
    candidateRelativePath = pathPart.slice(1);
  } else if (pathPart.endsWith(".md")) {
    const baseDir = path.posix.dirname(currentDocRelativePath);
    candidateRelativePath = path.posix.normalize(path.posix.join(baseDir, pathPart));
  } else {
    return href;
  }

  candidateRelativePath = stripLeadingSlashes(candidateRelativePath);
  if (!candidateRelativePath || candidateRelativePath.startsWith("..")) {
    return href;
  }

  if (candidateRelativePath.toLowerCase().endsWith(".md")) {
    return `${withLocalePrefix(toRoutePath(candidateRelativePath), locale)}${hash}`;
  }

  if (wasBookPrefixed) {
    if (/\.[a-z0-9]+$/i.test(candidateRelativePath)) {
      return `/${candidateRelativePath}${hash}`;
    }
    return `${withLocalePrefix(`/${candidateRelativePath}`, locale)}${hash}`;
  }

  if (pathPart.startsWith("/") && !/\.[a-z0-9]+$/i.test(candidateRelativePath)) {
    return `${withLocalePrefix(`/${candidateRelativePath}`, locale)}${hash}`;
  }

  return href;
}

export function isGeneratedCodeLeafDoc(relativePath: string): boolean {
  const normalized = normalizePathSlashes(relativePath);
  return (
    normalized.startsWith("generated/") &&
    normalized.includes("/code/") &&
    !normalized.endsWith("/code/index.md")
  );
}

export function isGeneratedCodeIndexDoc(relativePath: string): boolean {
  const normalized = normalizePathSlashes(relativePath);
  return normalized.startsWith("generated/") && normalized.endsWith("/code/index.md");
}

export function isGeneratedFeaturedShaderDoc(relativePath: string): boolean {
  const normalized = normalizePathSlashes(relativePath);
  return featuredGeneratedShaderDocPattern.test(normalized);
}
