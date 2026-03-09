import type { ViewerV2Location } from "../../types";
import { IndexStore } from "../index-store";
import type { RequestControl } from "../request-control";
import { resolveReferences } from "../resolver/reference-resolver";

export async function provideReferences(
  store: IndexStore,
  fileId: string,
  position: { line: number; col: number },
  control?: RequestControl,
): Promise<ViewerV2Location[]> {
  return resolveReferences(store, fileId, position, control);
}
