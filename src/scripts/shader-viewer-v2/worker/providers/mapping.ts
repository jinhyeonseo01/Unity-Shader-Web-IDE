import type { LSMapResponse } from "../../ls/protocol";
import { IndexStore } from "../index-store";

export function mapHostToEmbedded(
  store: IndexStore,
  fileId: string,
  position: { line: number; col: number },
): LSMapResponse | null {
  const doc = store.getDocument(fileId);
  if (!doc) return null;
  for (const block of doc.blockMap) {
    if (position.line < block.contentStartLine || position.line > block.contentEndLine) continue;
    return {
      fileId,
      line: position.line,
      col: position.col,
      blockId: block.blockId,
    };
  }
  return null;
}

export function mapEmbeddedToHost(
  store: IndexStore,
  fileId: string,
  position: { line: number; col: number },
): LSMapResponse | null {
  const doc = store.getDocument(fileId);
  if (!doc) return null;
  for (const block of doc.blockMap) {
    if (position.line < block.contentStartLine || position.line > block.contentEndLine) continue;
    const map = doc.sourceMap.find((item) => item.blockId === block.blockId);
    if (!map) continue;
    return {
      fileId,
      line: map.hostStartLine + (position.line - map.embeddedStartLine),
      col: position.col,
      blockId: map.blockId,
    };
  }
  return null;
}
