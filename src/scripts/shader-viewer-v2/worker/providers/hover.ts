import type { ViewerV2Hover } from "../../types";
import { IndexStore } from "../index-store";
import { resolveHover } from "../resolver/hover-resolver";

export function provideHover(
  store: IndexStore,
  fileId: string,
  position: { line: number; col: number },
): ViewerV2Hover | null {
  return resolveHover(store, fileId, position);
}
