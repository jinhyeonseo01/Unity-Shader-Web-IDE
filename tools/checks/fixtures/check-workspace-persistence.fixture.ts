// Workspace save and restore (W1–W7, 2026-12-02): the user's work is never
// overwritten by a shared link, and saved state survives what the browser does.
import {
  createInitialVirtualWorkspaceState,
  createVirtualFile,
  listVirtualWorkspaceFiles,
  listVirtualWorkspaceSummaries,
  onVirtualWorkspaceSaveResult,
  persistVirtualWorkspaceState,
  type VirtualWorkspaceState,
} from "../../../src/scripts/shader-viewer-v2/state/virtual-workspace-state";
import {
  applyWorkspaceSharePayload,
  buildWorkspaceSharePayload,
} from "../../../src/scripts/shader-viewer-v2/workspace/share-link";

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message);
}

function filesOf(workspace: VirtualWorkspaceState): string[] {
  return listVirtualWorkspaceFiles(workspace).map((file) => `${file.path}=${file.source}`).sort();
}

function checkSharedLinkKeepsUserWork(): void {
  const sender = createInitialVirtualWorkspaceState("fixture-sender");
  assert(createVirtualFile(sender, "Assets", "Shared.hlsl", "float shared;").ok, "sender file");
  const payload = buildWorkspaceSharePayload({ workspace: sender, openTabFileIds: [], activeTabFileId: null });

  // An empty active workspace takes the shared contents.
  const fresh = createInitialVirtualWorkspaceState("fixture-fresh");
  const intoEmpty = applyWorkspaceSharePayload(fresh, payload, "Shared");
  assert(intoEmpty.workspaceOutcome === "empty-active", `empty workspace reused, got ${intoEmpty.workspaceOutcome}`);
  assert(listVirtualWorkspaceSummaries(fresh).length === 1, "no extra workspace for an empty one");

  // The user's own work stays; the shared contents get a new workspace.
  const user = createInitialVirtualWorkspaceState("fixture-user");
  assert(createVirtualFile(user, "Assets", "Mine.hlsl", "float mine;").ok, "user file");
  const userWorkspaceId = user.activeWorkspaceId;
  const first = applyWorkspaceSharePayload(user, payload, "Shared");
  assert(first.workspaceOutcome === "created", `new workspace, got ${first.workspaceOutcome}`);
  assert(user.activeWorkspaceId !== userWorkspaceId, "shared contents open in another workspace");
  assert(filesOf(user).join() === "Assets/Shared.hlsl=float shared;", `shared files: ${filesOf(user).join()}`);
  const userSnapshot = user.workspaceSnapshotsById.get(userWorkspaceId);
  assert(userSnapshot?.files.length === 1 && userSnapshot.files[0].source === "float mine;", "user workspace kept");

  // The same link again switches to that workspace instead of adding another.
  const again = applyWorkspaceSharePayload(user, payload, "Shared");
  assert(again.workspaceOutcome === "same-content", `same link reuses, got ${again.workspaceOutcome}`);
  assert(listVirtualWorkspaceSummaries(user).length === 2, "still two workspaces");
}

// A Storage stand-in: `quotaLeft` characters, then setItem throws as browsers do.
function installFakeLocalStorage(quotaLeft: number): Map<string, string> {
  const items = new Map<string, string>();
  const storage = {
    getItem: (key: string) => items.get(key) ?? null,
    setItem: (key: string, value: string) => {
      if (value.length > quotaLeft) throw new DOMException("quota", "QuotaExceededError");
      items.set(key, value);
    },
    removeItem: (key: string) => void items.delete(key),
  };
  (globalThis as { window?: unknown }).window = { localStorage: storage };
  return items;
}

function checkSaveFailureIsReported(): void {
  const results: boolean[] = [];
  const stop = onVirtualWorkspaceSaveResult((saved) => results.push(saved));
  installFakeLocalStorage(1_000_000);
  const workspace = createInitialVirtualWorkspaceState("fixture-save");
  assert(createVirtualFile(workspace, "Assets", "Big.hlsl", "x".repeat(10)).ok, "file");
  assert(persistVirtualWorkspaceState(workspace) === true, "save with room succeeds");
  installFakeLocalStorage(10);
  assert(persistVirtualWorkspaceState(workspace) === false, "save over quota reports failure");
  installFakeLocalStorage(1_000_000);
  assert(persistVirtualWorkspaceState(workspace) === true, "save succeeds again");
  stop();
  assert(results.join() === "true,false,true", `listener saw ${results.join()}`);
  delete (globalThis as { window?: unknown }).window;
}

function main(): void {
  checkSharedLinkKeepsUserWork();
  checkSaveFailureIsReported();
  process.stdout.write("[check-workspace-persistence] ok\n");
}

main();
