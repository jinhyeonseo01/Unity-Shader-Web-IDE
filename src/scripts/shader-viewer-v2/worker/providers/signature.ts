import type { ViewerV2SignatureHelp } from "../../types";
import { IndexStore } from "../index-store";
import { resolveSignatureHelp } from "../resolver/signature-resolver";

export function provideSignatureHelp(
  store: IndexStore,
  fileId: string,
  position: { line: number; col: number },
): ViewerV2SignatureHelp | null {
  return resolveSignatureHelp(store, fileId, position);
}
