import {
  isExternalHref as isExternalHrefCore,
  rewriteMarkdownHref as rewriteMarkdownHrefCore,
  routePathToSlug as routePathToSlugCore,
  toRoutePath as toRoutePathCore,
} from "./doc-routes-core.mjs";
import type { Locale } from "./i18n";

export function toRoutePath(relativePath: string): string {
  return toRoutePathCore(relativePath);
}

export function routePathToSlug(routePath: string): string {
  return routePathToSlugCore(routePath);
}

export function isExternalHref(value: string): boolean {
  return isExternalHrefCore(value);
}

export function rewriteMarkdownHref(
  href: string,
  currentDocRelativePath: string,
  locale: Locale = "ko",
): string {
  void locale;
  return rewriteMarkdownHrefCore(href, currentDocRelativePath);
}
