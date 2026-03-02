import type { ViewerV2SemanticTokens } from "../../types";
import { IndexStore } from "../index-store";
import { resolveSemanticTokens } from "../resolver/semantic-token-resolver";

export function provideSemanticTokens(store: IndexStore, fileId: string): ViewerV2SemanticTokens {
  return resolveSemanticTokens(store, fileId);
}
