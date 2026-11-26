// Package source pages live at clean paths (plan §3.10 3):
//   <URP>/ShaderLibrary/Lighting.hlsl -> /urp/ShaderLibrary/Lighting.hlsl/
//   <URP>/ShaderLibrary              -> /urp/ShaderLibrary/ (folder list)
// Old /ide/files/<scope>/... pages are dropped (no 301: they were never in search results).
// /ide/files/ itself stays the list of every file page.
export const IDE_FILE_INDEX_ROUTE_PATH = "/ide/files/";

// File id scope -> first path segment. Built-in CGIncludes (`<BUILTIN>/...`) are
// link-only reference files: openable in the IDE, but no entry pages.
export const PACKAGE_ROUTE_SEGMENTS = {
  "<URP>": "urp",
  "<CORE>": "core",
  "<URP_CONFIG>": "urp-config",
};
const SCOPE_OF_SEGMENT = new Map(Object.entries(PACKAGE_ROUTE_SEGMENTS).map(([scope, segment]) => [segment, scope]));
// Source files end with a shader extension; folder names never contain a dot.
const SOURCE_FILE_NAME_RE = /\.(?:shader|hlsl|compute|cginc)$/i;

function splitFileId(fileId) {
  const match = /^(<[^>]+>)\/(.+)$/.exec(String(fileId || "").trim().replace(/\\/g, "/"));
  if (!match || !PACKAGE_ROUTE_SEGMENTS[match[1]]) return null;
  return { scope: match[1], segments: match[2].split("/").filter(Boolean) };
}

const encodeRouteSegment = (segment) => encodeURIComponent(segment);

function packagePath(scope, segments) {
  return `/${[PACKAGE_ROUTE_SEGMENTS[scope], ...segments.map(encodeRouteSegment)].join("/")}/`;
}

export function hasIdeFileRoute(fileId) {
  return splitFileId(fileId) !== null;
}

export function toIdeFileRoutePath(fileId) {
  const parts = splitFileId(fileId);
  return parts ? packagePath(parts.scope, parts.segments) : IDE_FILE_INDEX_ROUTE_PATH;
}

/** Folder list path of `<SCOPE>/a/b` (a folder id, without a file name). */
export function toIdeFolderRoutePath(folderId) {
  const [scope, ...segments] = String(folderId || "").split("/").filter(Boolean);
  return PACKAGE_ROUTE_SEGMENTS[scope] ? packagePath(scope, segments) : IDE_FILE_INDEX_ROUTE_PATH;
}

/** Package root and folders that contain `fileId`, outermost first: [{ folderId, name, routePath }]. */
export function folderTrailOf(fileId) {
  const parts = splitFileId(fileId);
  if (!parts) return [];
  const trail = [{ folderId: parts.scope, name: parts.scope, routePath: packagePath(parts.scope, []) }];
  for (let i = 1; i < parts.segments.length; i += 1) {
    const segments = parts.segments.slice(0, i);
    trail.push({ folderId: `${parts.scope}/${segments.join("/")}`, name: segments[i - 1], routePath: packagePath(parts.scope, segments) });
  }
  return trail;
}

/** `{ scope, segments, isFile }` for a package source path, else null. */
export function parsePackageRoutePath(pathname) {
  const normalized = String(pathname || "").trim().replace(/\\/g, "/");
  const segments = normalized.split("/").filter(Boolean);
  const scope = SCOPE_OF_SEGMENT.get(segments[0]);
  if (!scope) return null;
  let decoded;
  try {
    decoded = segments.slice(1).map((s) => decodeURIComponent(s));
  } catch {
    return null;
  }
  return { scope, segments: decoded, isFile: decoded.length > 0 && SOURCE_FILE_NAME_RE.test(decoded.at(-1)) };
}

export function isIdeFileRoutePath(pathname) {
  return parsePackageRoutePath(pathname)?.isFile === true;
}

export function isIdeFolderRoutePath(pathname) {
  return parsePackageRoutePath(pathname)?.isFile === false;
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
