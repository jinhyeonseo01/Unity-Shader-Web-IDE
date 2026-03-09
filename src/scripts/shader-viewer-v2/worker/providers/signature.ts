import type { ViewerV2SignatureHelp } from "../../types";
import { IndexStore } from "../index-store";
import type { RequestControl } from "../request-control";
import { resolveSignatureHelp } from "../resolver/signature-resolver";

export async function provideSignatureHelp(
  store: IndexStore,
  fileId: string,
  position: { line: number; col: number },
  control?: RequestControl,
): Promise<ViewerV2SignatureHelp | null> {
  return resolveSignatureHelp(store, fileId, position, control);
}
