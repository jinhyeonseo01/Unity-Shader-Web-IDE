import type { ViewerV2SemanticTokens } from "../../types";
import { IndexStore } from "../index-store";
import type { RequestControl } from "../request-control";
import { resolveSemanticTokens } from "../resolver/semantic-token-resolver";

export async function provideSemanticTokens(
  store: IndexStore,
  fileId: string,
  control?: RequestControl,
): Promise<ViewerV2SemanticTokens> {
  return resolveSemanticTokens(store, fileId, control);
}
