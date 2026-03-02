import type { ViewerV2Hover, ViewerV2Symbol } from "../../types";
import { getWordAtPosition, makeRange } from "../providers/shared";
import { IndexStore } from "../index-store";
import { routeQueryContext } from "../router/context-router";
import { resolveIdentifierBinding } from "./type-resolver";

function symbolMarkdown(symbol: ViewerV2Symbol): string[] {
  const lines: string[] = [];
  if (symbol.kind === "function") {
    lines.push(`\`\`\`hlsl\n${symbol.signature || `${symbol.detail || "void"} ${symbol.name}()`}\n\`\`\``);
  } else if (symbol.kind === "macro") {
    lines.push(`\`\`\`hlsl\n#define ${symbol.name}\n\`\`\``);
  } else if (symbol.kind === "include") {
    lines.push(`\`#include "${symbol.name}"\``);
  } else {
    const detail = symbol.detail ? `${symbol.detail} ` : "";
    lines.push(`\`\`\`hlsl\n${detail}${symbol.name}\n\`\`\``);
  }
  if (symbol.hover) {
    lines.push(symbol.hover);
  } else {
    lines.push(`kind: \`${symbol.kind}\` · file: \`${symbol.fileId}\``);
  }
  return lines;
}

function resolveWordSymbol(
  store: IndexStore,
  fileId: string,
  line: number,
  word: string,
): ViewerV2Symbol | null {
  const doc = store.getDocument(fileId);
  if (!doc) return null;
  const binding = resolveIdentifierBinding(store, doc, word, line).binding;
  if (binding?.symbolId) {
    const exact = store.getProjectSymbolById(binding.symbolId) || doc.symbols.find((item) => item.symbolId === binding.symbolId);
    if (exact) return exact;
  }
  const includeTargets = store.getIncludeTargetsTransitive(fileId);
  includeTargets.add(fileId);
  const candidates = [...doc.symbols.filter((item) => item.name === word)];
  for (const symbol of store.getProjectSymbolsByName(word)) {
    if (!includeTargets.has(symbol.fileId)) continue;
    candidates.push(symbol);
  }
  return candidates[0] || null;
}

export function resolveHover(
  store: IndexStore,
  fileId: string,
  position: { line: number; col: number },
): ViewerV2Hover | null {
  const doc = store.getDocument(fileId);
  if (!doc) return null;
  const context = routeQueryContext(doc, position);
  if (context.kind === "Comment") return null;
  const wordInfo = getWordAtPosition(doc, position.line, position.col);
  if (!wordInfo) return null;
  const symbol = resolveWordSymbol(store, fileId, position.line, wordInfo.word);
  if (!symbol) return null;
  return {
    range: makeRange(position.line, wordInfo.startCol, position.line, wordInfo.endCol),
    markdown: symbolMarkdown(symbol),
  };
}
