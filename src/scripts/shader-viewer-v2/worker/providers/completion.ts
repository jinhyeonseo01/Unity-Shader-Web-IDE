import type { ViewerV2CompletionItem } from "../../types";
import { IndexStore } from "../index-store";
import { resolveCompletions } from "../resolver/completion-resolver";

export function provideCompletions(
  store: IndexStore,
  fileId: string,
  position: { line: number; col: number },
): ViewerV2CompletionItem[] {
  return resolveCompletions(store, fileId, position);
}
