import type { ViewerV2CompletionItem } from "../../types";
import { IndexStore } from "../index-store";
import type { RequestControl } from "../request-control";
import { resolveCompletions } from "../resolver/completion-resolver";

export async function provideCompletions(
  store: IndexStore,
  fileId: string,
  position: { line: number; col: number },
  control?: RequestControl,
): Promise<ViewerV2CompletionItem[]> {
  return resolveCompletions(store, fileId, position, control);
}
