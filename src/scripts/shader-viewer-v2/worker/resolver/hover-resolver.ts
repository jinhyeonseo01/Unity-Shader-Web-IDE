import type { ViewerV2Hover, ViewerV2Symbol } from "../../types";
import { makeRange } from "../providers/shared";
import { IndexStore } from "../index-store";
import { createQueryEngine } from "../semantic/query-engine";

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
  if (symbol.branchState && symbol.branchState !== "active") {
    lines.push(`branch: \`${symbol.branchState}\``);
  }
  return lines;
}

export function resolveHover(
  store: IndexStore,
  fileId: string,
  position: { line: number; col: number },
): ViewerV2Hover | null {
  const engine = createQueryEngine(store, fileId);
  if (!engine) return null;
  const context = engine.getContext(position);
  if (context.kind === "Comment") return null;

  const wordInfo = engine.getWord(position);
  if (!wordInfo) return null;
  const symbol = engine.resolveIdentifierCandidates(position, wordInfo.word)[0];
  if (!symbol) return null;
  return {
    range: makeRange(position.line, wordInfo.startCol, position.line, wordInfo.endCol),
    markdown: symbolMarkdown(symbol),
  };
}
