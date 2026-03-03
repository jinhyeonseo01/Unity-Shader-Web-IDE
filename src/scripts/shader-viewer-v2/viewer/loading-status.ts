import type { ViewerV2SymbolLoadProgress } from "../symbol-index-loader";
import type { ViewerV2Layout } from "../ui/layout";

export type ViewerSymbolSnapshot = {
  projectSymbolsReady: boolean;
  projectSymbolsFailed: boolean;
};

export function formatCompactBytes(bytes: number): string {
  const safe = Math.max(0, Number(bytes || 0));
  if (safe < 1024) return `${safe} B`;
  if (safe < 1024 * 1024) return `${(safe / 1024).toFixed(1)} KB`;
  return `${(safe / (1024 * 1024)).toFixed(2)} MB`;
}

// Keep viewer status-message rules centralized so code/workspace modes stay consistent.
export function buildFileStatusMessage(
  fileId: string,
  lineCount: number,
  symbolSnapshot: ViewerSymbolSnapshot,
): string {
  if (symbolSnapshot.projectSymbolsReady) {
    return `${fileId} (${lineCount} lines)`;
  }
  if (symbolSnapshot.projectSymbolsFailed) {
    return `${fileId} (${lineCount} lines) · symbols unavailable`;
  }
  return `${fileId} (${lineCount} lines) · symbols loading...`;
}

export function setLoadingPopup(layout: Pick<ViewerV2Layout, "loadingEl" | "loadingTitleEl" | "loadingDetailEl">, title: string, detail: string): void {
  layout.loadingTitleEl.textContent = title;
  layout.loadingDetailEl.textContent = detail;
  layout.loadingEl.hidden = false;
}

export function hideLoadingPopup(layout: Pick<ViewerV2Layout, "loadingEl">): void {
  layout.loadingEl.hidden = true;
}

export function buildLoadingPopupContent(progress: ViewerV2SymbolLoadProgress): { title: string; detail: string } {
  const title = progress.phase === "index" ? "Loading Symbol Index" : "Loading Project Symbols";
  const bytesLabel =
    progress.totalBytes > 0 ? ` · ${formatCompactBytes(progress.loadedBytes)} / ${formatCompactBytes(progress.totalBytes)}` : "";
  const chunksLabel =
    progress.totalChunks > 0 ? ` · chunks ${progress.loadedChunks}/${progress.totalChunks}` : "";
  const detail = `${progress.message || "Loading..."}${chunksLabel}${bytesLabel}`;
  return { title, detail };
}
