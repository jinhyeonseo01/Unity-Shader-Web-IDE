import type { ViewerV2SymbolLoadProgress } from "../symbol-index-loader";
import type { ViewerV2Layout } from "../ui/layout";
import { getViewerV2Text, type ViewerV2Locale } from "../i18n";

export type ViewerSymbolSnapshot = {
  projectSymbolsReady: boolean;
  projectSymbolsFailed: boolean;
};

export type ViewerV2LoadingPopupOptions = {
  meta?: string | null;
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
  locale: ViewerV2Locale,
): string {
  if (symbolSnapshot.projectSymbolsReady) {
    return getViewerV2Text(locale, "status.file.symbolsReady", { fileId, lineCount });
  }
  if (symbolSnapshot.projectSymbolsFailed) {
    return getViewerV2Text(locale, "status.file.symbolsUnavailable", { fileId, lineCount });
  }
  return getViewerV2Text(locale, "status.file.symbolsLoading", { fileId, lineCount });
}

export function setLoadingPopup(
  layout: Pick<ViewerV2Layout, "loadingEl" | "loadingTitleEl" | "loadingDetailEl" | "loadingMetaEl">,
  title: string,
  detail: string,
  options?: ViewerV2LoadingPopupOptions,
): void {
  layout.loadingTitleEl.textContent = title;
  layout.loadingDetailEl.textContent = detail;
  const meta = String(options?.meta || "").trim();
  layout.loadingMetaEl.textContent = meta;
  layout.loadingMetaEl.hidden = !meta;
  layout.loadingEl.hidden = false;
}

export function hideLoadingPopup(layout: Pick<ViewerV2Layout, "loadingEl" | "loadingMetaEl">): void {
  layout.loadingMetaEl.textContent = "";
  layout.loadingMetaEl.hidden = true;
  layout.loadingEl.hidden = true;
}

export function buildLoadingPopupContent(
  progress: ViewerV2SymbolLoadProgress,
  locale: ViewerV2Locale,
): { title: string; detail: string } {
  const title = progress.phase === "index"
    ? getViewerV2Text(locale, "loading.popup.indexTitle")
    : getViewerV2Text(locale, "loading.popup.projectTitle");
  const bytesLabel =
    progress.totalBytes > 0 ? ` · ${formatCompactBytes(progress.loadedBytes)} / ${formatCompactBytes(progress.totalBytes)}` : "";
  const chunksLabel =
    progress.totalChunks > 0 ? ` · chunks ${progress.loadedChunks}/${progress.totalChunks}` : "";
  const detail = `${progress.message || getViewerV2Text(locale, "loading.popup.defaultMessage")}${chunksLabel}${bytesLabel}`;
  return { title, detail };
}
