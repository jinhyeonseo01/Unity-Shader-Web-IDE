import type { ViewerV2OutlineItem } from "../../types";
import { IndexStore } from "../index-store";

export function provideDocumentSymbols(store: IndexStore, fileId: string): ViewerV2OutlineItem[] {
  const doc = store.getDocument(fileId);
  if (!doc) return [];
  return [...doc.outline].sort((a, b) => {
    if (a.range.start.line !== b.range.start.line) {
      return a.range.start.line - b.range.start.line;
    }
    return a.range.start.col - b.range.start.col;
  });
}

