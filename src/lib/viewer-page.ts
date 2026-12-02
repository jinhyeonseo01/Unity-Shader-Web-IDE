import { hasIdeFileRoute } from "./ide-file-routes.mjs";
import { readIndexV5 } from "./index-v5.mjs";

// Namespace of the IDE's browser storage keys (workspaces, sessions, analyzer
// links). Not a package version: with one Unity version replaced in place,
// stored work stays across package updates. Tests pass their own namespace.
export const VIEWER_STORAGE_VERSION_DIR = "main";

export type ViewerPageContext = {
  /** Browser storage namespace (`VIEWER_STORAGE_VERSION_DIR`). */
  versionDir: string;
  /** URP package version of the index (manifest), e.g. `17.6.0`. */
  packageVersion: string;
  defaultFileId: string | null;
};

let cached: ViewerPageContext | null = null;

export function resolveViewerPageContext(): ViewerPageContext {
  if (cached) return cached;
  const index = readIndexV5();
  if (!index) {
    throw new Error("Index v5 not found under book/public/generated/v5. Run `pnpm build:index` first.");
  }
  const files: Array<{ fileId?: unknown }> = index.manifest.files ?? [];
  const first = files.find((file) => typeof file.fileId === "string" && hasIdeFileRoute(file.fileId));
  cached = {
    versionDir: VIEWER_STORAGE_VERSION_DIR,
    packageVersion: index.packageVersion,
    defaultFileId: typeof first?.fileId === "string" ? first.fileId : null,
  };
  return cached;
}
