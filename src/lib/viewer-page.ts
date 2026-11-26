import { hasIdeFileRoute } from "./ide-file-routes.mjs";
import { readIndexV5 } from "./index-v5.mjs";

// Namespace of the viewer's browser storage keys (workspaces, sessions,
// recent history). It was the v2 data folder name; kept so that stored user
// data stays reachable now that the viewer reads Index v5.
export const VIEWER_STORAGE_VERSION_DIR = "urp-17.5.0";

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
