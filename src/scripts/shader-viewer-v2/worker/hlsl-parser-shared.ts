export function makeRange(startLine: number, startCol: number, endLine: number, endCol: number) {
  return {
    start: { line: startLine, col: startCol },
    end: { line: endLine, col: endCol },
  };
}

export function stripLineComment(line: string): string {
  const idx = line.indexOf("//");
  return idx >= 0 ? line.slice(0, idx) : line;
}

export function symbolId(kind: string, name: string, fileId: string, line: number, col: number): string {
  return `symv2:${kind}:${name}:${fileId}:${line}:${col}`;
}

export function normalizeSymbolTypeName(typeName: string | null | undefined): string {
  const normalized = String(typeName || "")
    .replace(/\b(in|out|inout|uniform|const|static|precise|volatile|row_major|column_major)\b/g, "")
    .replace(/\s*:\s*[A-Za-z_][A-Za-z0-9_]*(?:\s*\([^)]*\))?/g, "")
    .replace(/\s*\[[^\]]*\]/g, "")
    .replace(/[?]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  if (!normalized) return "unknown";
  const tokens = normalized.split(" ").filter(Boolean);
  return tokens[tokens.length - 1] || "unknown";
}

export function toTypeRefId(typeName: string | null | undefined): string {
  return `type:${normalizeSymbolTypeName(typeName)}`;
}

export function countBraces(line: string): { open: number; close: number } {
  let open = 0;
  let close = 0;
  for (const ch of line) {
    if (ch === "{") open += 1;
    if (ch === "}") close += 1;
  }
  return { open, close };
}

export function hashString(input: string): string {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash += (hash << 1) + (hash << 4) + (hash << 7) + (hash << 8) + (hash << 24);
  }
  return `h${(hash >>> 0).toString(16)}`;
}

export function escapeRegExp(input: string): string {
  return input.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
