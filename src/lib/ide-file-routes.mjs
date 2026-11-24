export const IDE_FILE_ROUTE_PREFIX = "/ide/files/";
export const IDE_FILE_INDEX_ROUTE_PATH = IDE_FILE_ROUTE_PREFIX;

// Built-in CGIncludes (`<BUILTIN>/...`, analysis-core BUILTIN_INCLUDE_ALIAS) are
// link-only reference files: openable in the IDE, but no entry pages.
export function hasIdeFileRoute(fileId) {
  return !String(fileId || "").startsWith("<BUILTIN>/");
}

function normalizeFileIdSegments(fileId) {
  const normalized = String(fileId || "").trim().replace(/\\/g, "/");
  if (!normalized) return [];

  const scopeMatch = /^<([^>]+)>\/(.+)$/.exec(normalized);
  if (scopeMatch) {
    return [
      scopeMatch[1].toLowerCase(),
      ...scopeMatch[2].split("/"),
    ].filter(Boolean);
  }

  return normalized
    .replace(/[<>]/g, "")
    .split("/")
    .filter(Boolean);
}

function encodeRouteSegment(segment) {
  return encodeURIComponent(segment).replace(/%2F/gi, "/");
}

export function getIdeFileRouteSlug(fileId) {
  return normalizeFileIdSegments(fileId).join("/");
}

export function toIdeFileRoutePath(fileId) {
  const segments = normalizeFileIdSegments(fileId);
  if (segments.length === 0) {
    return IDE_FILE_ROUTE_PREFIX;
  }
  return `${IDE_FILE_ROUTE_PREFIX}${segments.map(encodeRouteSegment).join("/")}/`;
}

export function isIdeFileRoutePath(pathname) {
  const normalized = String(pathname || "").trim().replace(/\\/g, "/");
  return normalized === IDE_FILE_ROUTE_PREFIX || normalized.startsWith(IDE_FILE_ROUTE_PREFIX);
}

// Symbol entry pages (plan §3.10): one page per symbol name.
export const IDE_SYMBOL_ROUTE_PREFIX = "/symbol/";
export const IDE_SYMBOL_INDEX_ROUTE_PATH = "/symbols/";

export function toIdeSymbolRoutePath(name) {
  return `${IDE_SYMBOL_ROUTE_PREFIX}${encodeURIComponent(String(name || "").trim())}/`;
}

export function isIdeSymbolRoutePath(pathname) {
  const normalized = String(pathname || "").trim().replace(/\\/g, "/");
  return normalized.startsWith(IDE_SYMBOL_ROUTE_PREFIX) && normalized.length > IDE_SYMBOL_ROUTE_PREFIX.length;
}
