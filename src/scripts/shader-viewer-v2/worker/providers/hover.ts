import type { ViewerV2Hover } from "../../types";
import { getWordAtPosition, isPositionInComment, makeRange } from "./shared";
import { IndexStore } from "../index-store";

export function provideHover(
  store: IndexStore,
  fileId: string,
  position: { line: number; col: number },
): ViewerV2Hover | null {
  const doc = store.getDocument(fileId);
  if (!doc) return null;
  if (isPositionInComment(doc, position.line, position.col)) return null;
  const word = getWordAtPosition(doc, position.line, position.col);
  if (!word) return null;

  const sameName = [
    ...doc.symbols.filter((symbol) => symbol.name === word.word),
    ...store.getProjectSymbolsByName(word.word),
  ];
  if (sameName.length === 0) return null;

  const markdown: string[] = [];
  for (const symbol of sameName.slice(0, 4)) {
    const heading = `**${symbol.kind}** \`${symbol.name}\``;
    markdown.push(heading);
    if (symbol.signature) {
      markdown.push(`\`\`\`hlsl\n${symbol.signature}\n\`\`\``);
    } else if (symbol.detail) {
      markdown.push(symbol.detail);
    }
  }

  if (markdown.length === 0) return null;
  return {
    range: makeRange(position.line, word.startCol, position.line, word.endCol),
    markdown,
  };
}
