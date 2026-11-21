// Phase 5 (first wiring): answer navigation for read-only package files from
// the Index v5 files produced by tools/build-index.mjs. Results come from the
// new analysis core (preprocessor + parser + binder); when the index has no
// answer, callers fall back to the existing v2 worker path.

import { IndexClient, type IndexLocation } from "../../../analysis-core/index-client/index-client";
import type { ViewerV2Location } from "../types";

const PACKAGE_FILE_RE = /^<(URP|CORE|URP_CONFIG)>\//;

let clientPromise: Promise<IndexClient | null> | null = null;

async function fetchJson(url: string): Promise<unknown> {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`index v5: ${response.status} ${url}`);
  return response.json();
}

function getClient(): Promise<IndexClient | null> {
  clientPromise ??= (async () => {
    try {
      const current = (await fetchJson("/generated/v5/current.json")) as { root?: string };
      if (!current.root) return null;
      const base = `/generated/v5/${current.root}/`;
      return new IndexClient((rel) => fetchJson(`${base}${rel}`));
    } catch {
      return null; // index not generated: keep the v2 path only
    }
  })();
  return clientPromise;
}

export function isIndexedPackageFile(fileId: string): boolean {
  return PACKAGE_FILE_RE.test(fileId);
}

function toViewerLocation(location: IndexLocation): ViewerV2Location {
  return {
    fileId: location.fileId,
    range: {
      start: { line: location.line, col: location.col },
      end: { line: location.line, col: location.col + Math.max(1, location.length) },
    },
  } as ViewerV2Location;
}

export async function indexDefinition(fileId: string, line: number, col: number): Promise<ViewerV2Location[]> {
  if (!isIndexedPackageFile(fileId)) return [];
  const client = await getClient();
  if (!client) return [];
  try {
    return (await client.definition(fileId, { line, col })).map(toViewerLocation);
  } catch {
    return [];
  }
}

export async function indexReferences(fileId: string, line: number, col: number): Promise<ViewerV2Location[]> {
  if (!isIndexedPackageFile(fileId)) return [];
  const client = await getClient();
  if (!client) return [];
  try {
    return (await client.references(fileId, { line, col })).map(toViewerLocation);
  } catch {
    return [];
  }
}

export async function indexHover(fileId: string, line: number, col: number): Promise<{ title: string; kind: string; location: IndexLocation } | null> {
  if (!isIndexedPackageFile(fileId)) return null;
  const client = await getClient();
  if (!client) return null;
  try {
    return await client.hover(fileId, { line, col });
  } catch {
    return null;
  }
}

// Semantic tokens for package files from the index, encoded against the
// viewer's existing legend (`method` maps to `function`). Builtin types and
// keywords keep their lexical (Monarch) colors.
export async function indexSemanticTokens(
  fileId: string,
  legend: { tokenTypes: readonly string[]; tokenModifiers: readonly string[] },
): Promise<Uint32Array | null> {
  if (!isIndexedPackageFile(fileId)) return null;
  const client = await getClient();
  if (!client) return null;
  try {
    const unit = await client.unit(fileId);
    if (!unit) return null;
    const { semanticTokensFromIndexUnit } = await import("../../../analysis-core/services/semantic-tokens");
    const declarationBit = 1 << Math.max(0, legend.tokenModifiers.indexOf("declaration"));
    const tokens = semanticTokensFromIndexUnit(unit);
    if (tokens.length === 0) return null;
    const data: number[] = [];
    let prevLine = 0;
    let prevChar = 0;
    for (const t of tokens) {
      const typeIndex = legend.tokenTypes.indexOf(t.type === "method" ? "function" : t.type);
      if (typeIndex < 0) continue;
      const line = t.line - 1;
      const char = t.col - 1;
      const deltaLine = line - prevLine;
      data.push(deltaLine, deltaLine === 0 ? char - prevChar : char, t.length, typeIndex, t.modifiers & 1 ? declarationBit : 0);
      prevLine = line;
      prevChar = char;
    }
    return new Uint32Array(data);
  } catch {
    return null;
  }
}

// Inactive branch ranges for package files from the index (1-based lines).
export async function indexInactiveRanges(fileId: string): Promise<Array<{ startLine: number; endLine: number }> | null> {
  if (!isIndexedPackageFile(fileId)) return null;
  const client = await getClient();
  if (!client) return null;
  try {
    const unit = await client.unit(fileId);
    return unit ? unit.inactive.map(([startLine, endLine]) => ({ startLine, endLine })) : null;
  } catch {
    return null;
  }
}
