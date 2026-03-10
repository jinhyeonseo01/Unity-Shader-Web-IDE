import type { ViewerV2SymbolLoadProgress } from "../symbol-index-loader";
import type { ViewerV2Layout } from "../ui/layout";
import { getViewerV2Text, type ViewerV2Locale } from "../i18n";

export type ViewerSymbolSnapshot = {
  projectSymbolsReady: boolean;
  projectSymbolsFailed: boolean;
};

export type ViewerV2LoadingPopupOwner = "project-symbols" | "preprocess-analysis" | "legacy-default";

export type ViewerV2LoadingPopupContent = {
  title: string;
  detail: string;
  meta?: string | null;
};

export type ViewerV2LoadingPopupOptions = {
  meta?: string | null;
};

type LoadingLayout = Pick<ViewerV2Layout, "loadingEl" | "loadingStackEl">;

const LOADING_CARD_OWNER_ATTR = "data-svv2-loading-owner";
const LOADING_CARD_UPDATED_AT_ATTR = "data-svv2-loading-updated-at";

function createLoadingCard(owner: ViewerV2LoadingPopupOwner): HTMLElement {
  const card = document.createElement("div");
  card.className = "shader-viewer-v2-loading-card";
  card.setAttribute(LOADING_CARD_OWNER_ATTR, owner);

  const indicator = document.createElement("div");
  indicator.className = "shader-viewer-v2-loading-indicator";
  indicator.setAttribute("aria-hidden", "true");
  const spinner = document.createElement("span");
  spinner.className = "shader-viewer-v2-loading-spinner";
  indicator.appendChild(spinner);

  const title = document.createElement("p");
  title.className = "shader-viewer-v2-loading-title";
  title.setAttribute("data-svv2-loading-card-title", "");

  const detail = document.createElement("p");
  detail.className = "shader-viewer-v2-loading-detail";
  detail.setAttribute("data-svv2-loading-card-detail", "");

  const meta = document.createElement("p");
  meta.className = "shader-viewer-v2-loading-meta";
  meta.setAttribute("data-svv2-loading-card-meta", "");
  meta.hidden = true;

  card.append(indicator, title, detail, meta);
  return card;
}

function getLoadingCard(layout: LoadingLayout, owner: ViewerV2LoadingPopupOwner): HTMLElement | null {
  return layout.loadingStackEl.querySelector<HTMLElement>(`[${LOADING_CARD_OWNER_ATTR}="${owner}"]`);
}

function syncLoadingContainerVisibility(layout: LoadingLayout): void {
  layout.loadingEl.hidden = !layout.loadingStackEl.firstElementChild;
}

function resortLoadingCards(layout: LoadingLayout): void {
  const cards = [...layout.loadingStackEl.querySelectorAll<HTMLElement>(`[${LOADING_CARD_OWNER_ATTR}]`)];
  cards.sort((left, right) => {
    const leftUpdatedAt = Number(left.getAttribute(LOADING_CARD_UPDATED_AT_ATTR) || 0);
    const rightUpdatedAt = Number(right.getAttribute(LOADING_CARD_UPDATED_AT_ATTR) || 0);
    return rightUpdatedAt - leftUpdatedAt;
  });
  layout.loadingStackEl.replaceChildren(...cards);
}

export function hasLoadingPopup(layout: LoadingLayout, owner: ViewerV2LoadingPopupOwner): boolean {
  return !!getLoadingCard(layout, owner);
}

export function upsertLoadingPopup(
  layout: LoadingLayout,
  owner: ViewerV2LoadingPopupOwner,
  content: ViewerV2LoadingPopupContent,
): void {
  const card = getLoadingCard(layout, owner) || createLoadingCard(owner);
  const titleEl = card.querySelector<HTMLElement>("[data-svv2-loading-card-title]");
  const detailEl = card.querySelector<HTMLElement>("[data-svv2-loading-card-detail]");
  const metaEl = card.querySelector<HTMLElement>("[data-svv2-loading-card-meta]");
  if (!titleEl || !detailEl || !metaEl) {
    throw new Error(`Loading card markup is incomplete for owner: ${owner}`);
  }

  titleEl.textContent = content.title;
  detailEl.textContent = content.detail;
  const meta = String(content.meta || "").trim();
  metaEl.textContent = meta;
  metaEl.hidden = !meta;
  card.setAttribute(LOADING_CARD_UPDATED_AT_ATTR, String(Date.now()));

  if (!card.parentElement) {
    layout.loadingStackEl.appendChild(card);
  }
  resortLoadingCards(layout);
  syncLoadingContainerVisibility(layout);
}

export function removeLoadingPopup(layout: LoadingLayout, owner: ViewerV2LoadingPopupOwner): void {
  const card = getLoadingCard(layout, owner);
  if (card) {
    card.remove();
  }
  syncLoadingContainerVisibility(layout);
}

export function clearLoadingPopups(layout: LoadingLayout): void {
  layout.loadingStackEl.replaceChildren();
  syncLoadingContainerVisibility(layout);
}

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

// Compatibility wrappers for any remaining legacy/single-owner call paths.
export function setLoadingPopup(
  layout: LoadingLayout,
  title: string,
  detail: string,
  options?: ViewerV2LoadingPopupOptions,
): void {
  upsertLoadingPopup(layout, "legacy-default", {
    title,
    detail,
    meta: options?.meta || null,
  });
}

export function hideLoadingPopup(layout: LoadingLayout): void {
  removeLoadingPopup(layout, "legacy-default");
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
