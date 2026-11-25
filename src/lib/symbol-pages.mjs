// Build-time data for the symbol entry pages (plan §3.10, `/symbol/<name>`),
// read from the Index v5 output only:
//   search.json  rows [name, kind, fileIndex, line, col, detail]
//   manifest.json files (fileIndex -> fileId)
//   xref/*.json  symbolId -> occurrences [fileIndex, line, col, role]
//
// One page per name (all definitions of the name, every package and file, on
// one page). Thin pages are skipped (§3.10 6): only functions, structs and
// macros, no include guards, and only names that are used somewhere.

import fs from "node:fs";
import path from "node:path";
import { hasIdeFileRoute, toIdeFileRoutePath, toIdeSymbolRoutePath } from "./ide-file-routes.mjs";
import { DEFAULT_GENERATED_ROOT, readIndexV5 } from "./index-v5.mjs";
import { rowInProfile } from "../analysis-core/index-client/chunk.ts";

const PAGE_KINDS = new Set(["function", "struct", "macro"]);
const INCLUDE_GUARD_RE = /(_INCLUDED|_HLSL|_H)$/;
const ROLE_DECL = 0;
const USED_IN_LIMIT = 12; // files listed on a symbol page (most uses first)

// Name part of a symbol id: `<file>#function:Name(args)~2` -> `Name`.
const nameOfSymbolId = (id) => id.replace(/^.*[#/:]([A-Za-z_][A-Za-z0-9_]*)(?:\(.*\))?(?:@\d+)?(?:~\d+)?$/, "$1");

function readSymbolIndex(generatedRoot) {
  const index = readIndexV5(generatedRoot);
  if (!index) return null;
  const xrefDir = path.join(index.dir, "xref");
  const xrefChunks = fs.existsSync(xrefDir)
    ? fs.readdirSync(xrefDir).filter((f) => f.endsWith(".json")).sort().map((f) => index.readJson(`xref/${f}`))
    : [];
  return { root: index.root, manifest: index.manifest, search: index.readJson("search.json"), xrefChunks };
}

const PACKAGE_LABELS = { URP: "URP", CORE: "Core" };
const packageOfFileId = (fileId) => {
  const scope = /^<([^>]+)>/.exec(fileId)?.[1] ?? "";
  return PACKAGE_LABELS[scope] ?? scope;
};

let pagesCache = null;
let pagesCacheRoot = null;

/**
 * `line`/`col` are 1-based. `packageVersion` is the index's package version (e.g. "17.6").
 * `usedIn`: the files with the most uses (internal links to their file pages).
 * @returns {Array<{ name: string, routePath: string, kinds: string[], packages: string[], packageVersion: string,
 *   useCount: number, usedInFiles: number,
 *   usedIn: Array<{ fileId: string, fileRoutePath: string, count: number }>,
 *   definitions: Array<{ kind: string, fileId: string, package: string, line: number, col: number, detail: string, fileRoutePath: string }> }>}
 */
export function buildSymbolPages(generatedRoot = DEFAULT_GENERATED_ROOT) {
  if (pagesCache && pagesCacheRoot === generatedRoot) return pagesCache;
  const index = readSymbolIndex(generatedRoot);
  if (!index) return []; // index not generated
  const packageVersion = /-(\d+\.\d+)(?:\.\d+)?$/.exec(index.root)?.[1] ?? "";
  const files = index.manifest.files ?? [];

  // Uses per name (every non-declaration occurrence) and the files they are in.
  const useCount = new Map();
  const useFiles = new Map();
  for (const chunk of index.xrefChunks) {
    for (const [symbolId, occurrences] of Object.entries(chunk)) {
      const name = nameOfSymbolId(symbolId);
      for (const [fileIndex, , , role, mask] of occurrences) {
        if (role === ROLE_DECL || !rowInProfile(mask, [])) continue; // default profile (no keywords) only
        useCount.set(name, (useCount.get(name) ?? 0) + 1);
        if (!useFiles.has(name)) useFiles.set(name, new Map());
        const perFile = useFiles.get(name);
        perFile.set(fileIndex, (perFile.get(fileIndex) ?? 0) + 1);
      }
    }
  }

  const byName = new Map();
  for (const [name, kind, fileIndex, line, col, detail] of index.search.rows ?? []) {
    if (!PAGE_KINDS.has(kind) || INCLUDE_GUARD_RE.test(name)) continue;
    const fileId = files[fileIndex]?.fileId;
    if (!fileId) continue;
    if (!byName.has(name)) byName.set(name, []);
    byName.get(name).push({
      kind, fileId, package: packageOfFileId(fileId), line, col, detail, fileRoutePath: toIdeFileRoutePath(fileId),
    });
  }

  const pages = [];
  for (const [name, definitions] of byName) {
    const uses = useCount.get(name) ?? 0;
    if (uses === 0) continue;
    definitions.sort((a, b) => a.fileId.localeCompare(b.fileId) || a.line - b.line || a.col - b.col);
    pages.push({
      name,
      routePath: toIdeSymbolRoutePath(name),
      kinds: [...new Set(definitions.map((d) => d.kind))],
      packages: [...new Set(definitions.map((d) => d.package))],
      packageVersion,
      useCount: uses,
      usedInFiles: useFiles.get(name)?.size ?? 0,
      usedIn: [...(useFiles.get(name) ?? [])]
        .map(([fileIndex, count]) => ({ fileId: files[fileIndex]?.fileId, count }))
        .filter((u) => u.fileId && hasIdeFileRoute(u.fileId))
        .sort((a, b) => b.count - a.count || a.fileId.localeCompare(b.fileId))
        .slice(0, USED_IN_LIMIT)
        .map((u) => ({ ...u, fileRoutePath: toIdeFileRoutePath(u.fileId) })),
      definitions,
    });
  }
  pagesCache = pages.sort((a, b) => a.name.localeCompare(b.name));
  pagesCacheRoot = generatedRoot;
  return pagesCache;
}

/** Symbol pages of the symbols defined in each file: fileId -> [{ name, kind, routePath }]. */
let byFileCache = null;
export function symbolPagesByFile(generatedRoot = DEFAULT_GENERATED_ROOT) {
  if (byFileCache && byFileCache.root === generatedRoot) return byFileCache.byFile;
  const byFile = new Map();
  for (const page of buildSymbolPages(generatedRoot)) {
    for (const definition of page.definitions) {
      const list = byFile.get(definition.fileId) ?? [];
      if (!list.some((entry) => entry.name === page.name)) {
        list.push({ name: page.name, kind: definition.kind, routePath: page.routePath });
      }
      byFile.set(definition.fileId, list);
    }
  }
  byFileCache = { root: generatedRoot, byFile };
  return byFile;
}
