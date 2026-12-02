import type {
  ViewerV2DomainKind,
  ViewerV2Reference,
  ViewerV2Symbol,
  ViewerV2SymbolKind,
} from "../types";
import type { ViewerV2IndexSymbolEntry } from "../ui/symbol-index-page";

export type SymbolIndexDomainsPayload = Record<
  ViewerV2DomainKind,
  { symbols: ViewerV2Symbol[]; references: ViewerV2Reference[] }
>;

export function buildProjectIndexEntries(
  domains: SymbolIndexDomainsPayload,
  options: {
    isFileVisible: (fileId: string) => boolean;
  },
): ViewerV2IndexSymbolEntry[] {
  const out: ViewerV2IndexSymbolEntry[] = [];
  const seen = new Set<string>();

  const push = (domain: ViewerV2DomainKind, symbol: ViewerV2Symbol) => {
    const fileId = String(symbol.fileId || "").trim();
    const name = String(symbol.name || "").trim();
    if (!fileId || !name) return;
    if (!options.isFileVisible(fileId)) return;

    const line = Math.max(1, Math.floor(Number(symbol.range?.start?.line || 1)));
    const col = Math.max(1, Math.floor(Number(symbol.range?.start?.col || 1)));
    const kind = String(symbol.kind || "").trim() as ViewerV2SymbolKind;
    if (!kind) return;

    const stableId = symbol.symbolId || `${domain}:${fileId}:${kind}:${name}:${line}:${col}`;
    if (seen.has(stableId)) return;
    seen.add(stableId);

    const detail = String(symbol.signature || symbol.detail || "").trim();
    const hover = String(symbol.hover || "").trim();
    const domainLabel = String(domain || "").trim();

    out.push({
      id: stableId,
      name,
      kind,
      fileId,
      line,
      col,
      domain: domainLabel || "value",
      detail,
      searchText: [name, kind, domainLabel, fileId, detail, hover].join("\n").toLowerCase(),
    });
  };

  for (const [domainKey, bucket] of Object.entries(domains) as Array<[ViewerV2DomainKind, { symbols: ViewerV2Symbol[]; references: ViewerV2Reference[] }]>) {
    for (const symbol of bucket.symbols || []) {
      push(domainKey, symbol);
    }
  }

  out.sort((a, b) => (
    a.name.localeCompare(b.name)
    || a.kind.localeCompare(b.kind)
    || a.fileId.localeCompare(b.fileId)
    || a.line - b.line
    || a.col - b.col
  ));

  return out;
}

export function collectIndexKindOptions(entries: ViewerV2IndexSymbolEntry[]): string[] {
  return [
    "all",
    ...new Set(
      entries
        .map((entry) => String(entry.kind || "").trim().toLowerCase())
        .filter((value) => value.length > 0),
    ),
  ];
}
