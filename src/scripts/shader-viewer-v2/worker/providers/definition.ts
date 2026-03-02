import type { ViewerV2Location } from "../../types";
import { IndexStore } from "../index-store";
import { resolveDefinitions } from "../resolver/definition-resolver";

export function provideDefinitions(
  store: IndexStore,
  fileId: string,
  position: { line: number; col: number },
): ViewerV2Location[] {
  return resolveDefinitions(store, fileId, position);
}
