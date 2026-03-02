import type { ViewerV2Diagnostic } from "../../types";
import { IndexStore } from "../index-store";

export function provideDiagnostics(store: IndexStore, fileId: string): ViewerV2Diagnostic[] {
  const doc = store.getDocument(fileId);
  if (!doc) return [];
  return doc.diagnostics;
}

