import type { ViewerV2Location } from "../../types";
import { getWordAtPosition, isPositionInComment } from "./shared";
import { IndexStore } from "../index-store";
import { provideDefinitions } from "./definition";

export function provideReferences(
  store: IndexStore,
  fileId: string,
  position: { line: number; col: number },
): ViewerV2Location[] {
  const doc = store.getDocument(fileId);
  if (!doc) return [];
  if (isPositionInComment(doc, position.line, position.col)) return [];

  const defs = provideDefinitions(store, fileId, position);
  if (defs.length === 0) {
    const word = getWordAtPosition(doc, position.line, position.col);
    if (!word) return [];
    const direct = doc.tokens
      .filter((token) => token.name === word.word)
      .map((token) => ({
        fileId,
        range: {
          start: { line: token.line, col: token.startCol },
          end: { line: token.line, col: token.endCol },
        },
        score: 100,
        reason: "token",
      }));
    return direct.slice(0, 100);
  }

  const config = store.getConfig();
  const byFile = new Set(config.files.map((file) => file.fileId));
  const topDef = defs[0];
  const symbol = config.symbols.find(
    (entry) =>
      entry.fileId === topDef.fileId
      && entry.range.start.line === topDef.range.start.line
      && entry.range.start.col === topDef.range.start.col,
  );
  if (!symbol) return defs;

  const refs = store
    .getProjectReferencesBySymbolId(symbol.symbolId)
    .filter((ref) => byFile.has(ref.fileId))
    .map((ref) => ({
      fileId: ref.fileId,
      range: ref.range,
      score: ref.refKind === "definition" ? 2000 : 500,
      reason: ref.refKind,
    }));

  if (refs.length > 0) {
    return refs.slice(0, 300);
  }
  return defs;
}
