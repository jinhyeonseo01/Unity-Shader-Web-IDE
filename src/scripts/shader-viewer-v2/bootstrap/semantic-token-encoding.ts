import { SEMANTIC_TOKEN_LEGEND } from "./constants";
import type { ViewerV2SemanticTokens } from "../types";

export function encodeSemanticTokens(payload: ViewerV2SemanticTokens): Uint32Array {
  const tokenTypeIndex = new Map<string, number>(
    SEMANTIC_TOKEN_LEGEND.tokenTypes.map((item, index) => [item, index]),
  );
  const tokenModifierIndex = new Map<string, number>(
    SEMANTIC_TOKEN_LEGEND.tokenModifiers.map((item, index) => [item, index]),
  );
  const sorted = [...payload.tokens].sort((a, b) => {
    if (a.line !== b.line) return a.line - b.line;
    if (a.startCol !== b.startCol) return a.startCol - b.startCol;
    return a.length - b.length;
  });
  const data: number[] = [];
  let lastLine = 1;
  let lastStart = 1;
  for (const token of sorted) {
    const line = Math.max(1, Math.floor(token.line));
    const startCol = Math.max(1, Math.floor(token.startCol));
    const length = Math.max(1, Math.floor(token.length));
    const type = tokenTypeIndex.get(token.tokenType) ?? tokenTypeIndex.get("variable") ?? 0;
    let modifierMask = 0;
    for (const modifier of token.tokenModifiers || []) {
      const bit = tokenModifierIndex.get(modifier);
      if (bit === undefined) continue;
      modifierMask |= (1 << bit);
    }
    const deltaLine = line - lastLine;
    const deltaStart = deltaLine === 0 ? startCol - lastStart : startCol - 1;
    data.push(deltaLine, Math.max(0, deltaStart), length, type, modifierMask);
    lastLine = line;
    lastStart = startCol;
  }
  return Uint32Array.from(data);
}
