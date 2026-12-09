// "Copy Relative Path" of any tree row: a package file or folder copies its
// path as the Files panel shows it (`<URP>/ShaderLibrary/Core.hlsl`); a
// workspace entry, by path or by `virtual:` id, copies it relative to `Assets`,
// as an #include from another workspace file writes it.

import { copyText } from "../../shared/clipboard";
import { getVirtualFilePathFromId } from "../state/virtual-workspace-state";
import { toWorkspaceRelativePath } from "../workspace/share-link";
import type { RuntimeState } from "./runtime-state";

export function treeRelativePath(path: string): string {
  const workspacePath = getVirtualFilePathFromId(path) ?? path;
  return toWorkspaceRelativePath(workspacePath) || workspacePath;
}

export async function copyTreeRelativePath(
  state: RuntimeState,
  deps: {
    text: (state: RuntimeState, key: string, vars?: Record<string, string | number>) => string;
    setStatus: (state: RuntimeState, message: string) => void;
  },
  path: string,
): Promise<void> {
  const relative = treeRelativePath(path);
  const copied = await copyText(relative);
  deps.setStatus(state, deps.text(state, copied ? "status.copyRelativePath.copied" : "status.copyRelativePath.failed", { path: relative }));
}
