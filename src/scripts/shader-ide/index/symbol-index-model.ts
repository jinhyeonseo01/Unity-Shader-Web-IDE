import type {
  ViewerDomainKind,
  ViewerReference,
  ViewerSymbol,
  ViewerSymbolKind,
} from "../types";
import type { ViewerIndexSymbolEntry } from "../ui/symbol-index-page";

export type SymbolIndexDomainsPayload = Record<
  ViewerDomainKind,
  { symbols: ViewerSymbol[]; references: ViewerReference[] }
>;

export function buildProjectIndexEntries(
  domains: SymbolIndexDomainsPayload,
  options: {
    isFileVisible: (fileId: string) => boolean;
  },
): ViewerIndexSymbolEntry[] {
  const out: ViewerIndexSymbolEntry[] = [];
  const seen = new Set<string>();

  const push = (domain: ViewerDomainKind, symbol: ViewerSymbol) => {
    const fileId = String(symbol.fileId || "").trim();
    const name = String(symbol.name || "").trim();
    if (!fileId || !name) return;
    if (!options.isFileVisible(fileId)) return;

    const line = Math.max(1, Math.floor(Number(symbol.range?.start?.line || 1)));
    const col = Math.max(1, Math.floor(Number(symbol.range?.start?.col || 1)));
    const kind = String(symbol.kind || "").trim() as ViewerSymbolKind;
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

  for (const [domainKey, bucket] of Object.entries(domains) as Array<[ViewerDomainKind, { symbols: ViewerSymbol[]; references: ViewerReference[] }]>) {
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

export function collectIndexKindOptions(entries: ViewerIndexSymbolEntry[]): string[] {
  return [
    "all",
    ...new Set(
      entries
        .map((entry) => String(entry.kind || "").trim().toLowerCase())
        .filter((value) => value.length > 0),
    ),
  ];
}
