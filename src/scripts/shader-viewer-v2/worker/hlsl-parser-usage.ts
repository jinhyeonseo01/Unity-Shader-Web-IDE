import type { ViewerV2LocalScope, ViewerV2Symbol } from "../types";
import {
  extractSameLineCallEvidence,
  isCallableSymbolKind,
  normalizeCallableTypeName,
  selectBestCallableCandidate,
} from "../shared/callable-ranking-core.js";
import { stripLineComment } from "./hlsl-parser-shared";

export function extractIdentifiers(line: string): Array<{ name: string; startCol: number; endCol: number }> {
  const cleaned = stripLineComment(line);
  const out: Array<{ name: string; startCol: number; endCol: number }> = [];
  const regex = /\b[A-Za-z_][A-Za-z0-9_]*\b/g;
  let match: RegExpExecArray | null = null;
  while ((match = regex.exec(cleaned)) !== null) {
    out.push({
      name: match[0],
      startCol: match.index + 1,
      endCol: match.index + match[0].length + 1,
    });
  }
  return out;
}

export const IDENTIFIER_SKIP_SET = new Set<string>([
  "if",
  "else",
  "for",
  "while",
  "switch",
  "case",
  "return",
  "break",
  "continue",
  "discard",
  "do",
  "sizeof",
  "true",
  "false",
  "defined",
]);

export function findInnermostScope(localScopes: ViewerV2LocalScope[], line: number): ViewerV2LocalScope | null {
  let best: ViewerV2LocalScope | null = null;
  for (const scope of localScopes) {
    if (line < scope.startLine || line > scope.endLine) continue;
    if (!best) {
      best = scope;
      continue;
    }
    const bestSpan = Math.max(1, best.endLine - best.startLine);
    const span = Math.max(1, scope.endLine - scope.startLine);
    if (span < bestSpan) best = scope;
  }
  return best;
}

export function collectScopeChain(localScopes: ViewerV2LocalScope[], scopeId: string | null): string[] {
  if (!scopeId) return [];
  const byId = new Map(localScopes.map((scope) => [scope.scopeId, scope]));
  const out: string[] = [];
  let cursor: string | null = scopeId;
  while (cursor) {
    out.push(cursor);
    cursor = byId.get(cursor)?.parentScopeId || null;
  }
  return out;
}

function buildScopeIndex(scopeChain: string[]): Map<string, number> {
  return new Map(scopeChain.map((scopeId, index) => [scopeId, index]));
}

function resolveIdentifierTypeFromSymbols(
  symbols: ViewerV2Symbol[],
  name: string,
  line: number,
  scopeChain: string[],
): string | null {
  const resolved = resolveUsageSymbol({
    symbols,
    name,
    line,
    scopeChain,
    accessMode: "read",
  });
  return normalizeCallableTypeName(resolved?.detail || null);
}

function isKnownTypeName(symbols: ViewerV2Symbol[], name: string): boolean {
  const normalized = normalizeCallableTypeName(name);
  if (!normalized) return false;
  return symbols.some((symbol) => (
    (symbol.kind === "struct" || symbol.kind === "type-alias")
    && normalizeCallableTypeName(symbol.name) === normalized
  ));
}

export function resolveUsageSymbol(params: {
  symbols: ViewerV2Symbol[];
  name: string;
  line: number;
  scopeChain: string[];
  accessMode?: "read" | "write" | "call" | "attribute";
}): ViewerV2Symbol | null {
  const callContext = params.accessMode === "call";
  const candidates = params.symbols.filter((symbol) => (
    symbol.name === params.name
    && (callContext
      ? isCallableSymbolKind(symbol.kind) || symbol.range.start.line <= params.line
      : symbol.range.start.line <= params.line)
  ));
  if (candidates.length === 0) return null;

  const scopeIndex = buildScopeIndex(params.scopeChain);
  candidates.sort((a, b) => {
    if (callContext) {
      const aCallable = isCallableSymbolKind(a.kind) ? 0 : 1;
      const bCallable = isCallableSymbolKind(b.kind) ? 0 : 1;
      if (aCallable !== bCallable) return aCallable - bCallable;
    }
    const aDist = scopeIndex.has(String(a.scopeId || "")) ? scopeIndex.get(String(a.scopeId || ""))! : Number.MAX_SAFE_INTEGER;
    const bDist = scopeIndex.has(String(b.scopeId || "")) ? scopeIndex.get(String(b.scopeId || ""))! : Number.MAX_SAFE_INTEGER;
    if (aDist !== bDist) return aDist - bDist;
    const aLineDelta = Math.abs(params.line - a.range.start.line);
    const bLineDelta = Math.abs(params.line - b.range.start.line);
    if (aLineDelta !== bLineDelta) return aLineDelta - bLineDelta;
    return a.symbolId.localeCompare(b.symbolId);
  });
  return candidates[0] || null;
}

export function resolveCallUsageSymbol(params: {
  symbols: ViewerV2Symbol[];
  name: string;
  line: number;
  lineText: string;
  endCol: number;
  scopeChain: string[];
  currentFileId: string;
}): ViewerV2Symbol | null {
  const candidates = params.symbols.filter((symbol) => (
    symbol.name === params.name
    && isCallableSymbolKind(symbol.kind)
  ));
  if (candidates.length === 0) return null;

  const evidence = extractSameLineCallEvidence({
    lineText: params.lineText,
    identifierEndCol: params.endCol,
    resolveIdentifierType: (name) => resolveIdentifierTypeFromSymbols(
      params.symbols,
      name,
      params.line,
      params.scopeChain,
    ),
    isKnownTypeName: (name) => isKnownTypeName(params.symbols, name),
  });

  return selectBestCallableCandidate(candidates, {
    currentFileId: params.currentFileId,
    currentLine: params.line,
    scopeChain: params.scopeChain,
    argCount: evidence.recoverable ? evidence.argCount : null,
    argTypes: evidence.recoverable ? evidence.argTypes : null,
  });
}

export function inferAccessMode(lineText: string, startCol: number, endCol: number): "read" | "write" | "call" {
  const left = lineText.slice(0, Math.max(0, startCol - 1));
  const right = lineText.slice(Math.max(0, endCol - 1));
  if (/^\s*\(/.test(right)) return "call";
  if (/^\s*(\+\+|--)/.test(right)) return "write";
  if (/(?:\+\+|--)\s*$/.test(left)) return "write";
  const assignment = /^\s*([+\-*/%&|^]?=)/.exec(right);
  if (assignment && !/^(==|!=|<=|>=)$/.test(assignment[1])) {
    return "write";
  }
  return "read";
}
