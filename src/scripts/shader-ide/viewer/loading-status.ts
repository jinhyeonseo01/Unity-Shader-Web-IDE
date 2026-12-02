import type { ViewerLayout } from "../ui/layout";
import { getViewerText, type ViewerLocale } from "../i18n";

export type ViewerSymbolSnapshot = {
  projectSymbolsReady: boolean;
  projectSymbolsFailed: boolean;
};

// Loading cards: only the keyword re-analysis (preprocess-analysis) uses them.
// Index loads and worker analyses show in the toolbar activity (activity.ts).
export type ViewerLoadingPopupPresetId = "preprocess-analysis";

export type ViewerLoadingPopupOwner = ViewerLoadingPopupPresetId;

export type ViewerLoadingPopupContent = {
  title: string;
  detail: string;
  meta?: string | null;
  background?: boolean;
};

type LoadingLayout = Pick<ViewerLayout, "loadingEl" | "loadingStackEl">;

const LOADING_CARD_TASK_ID_ATTR = "data-ide-loading-task-id";
const LOADING_CARD_PRESET_ATTR = "data-ide-loading-preset";
const LOADING_CARD_UPDATED_AT_ATTR = "data-ide-loading-updated-at";
const LOADING_CARD_BACKGROUND_ATTR = "data-ide-loading-background";

function escapeAttributeSelectorValue(value: string): string {
  return String(value).replace(/\\/g, "\\\\").replace(/"/g, '\\"');
}

function createLoadingCard(taskId: string, presetId: ViewerLoadingPopupPresetId): HTMLElement {
  const card = document.createElement("div");
  card.className = "shader-ide-loading-card";
  card.setAttribute(LOADING_CARD_TASK_ID_ATTR, taskId);
  card.setAttribute(LOADING_CARD_PRESET_ATTR, presetId);

  const header = document.createElement("div");
  header.className = "shader-ide-loading-header";

  const indicator = document.createElement("div");
  indicator.className = "shader-ide-loading-indicator";
  indicator.setAttribute("aria-hidden", "true");
  const spinner = document.createElement("span");
  spinner.className = "shader-ide-loading-spinner";
  indicator.appendChild(spinner);

  const title = document.createElement("p");
  title.className = "shader-ide-loading-title";
  title.setAttribute("data-ide-loading-card-title", "");

  const detail = document.createElement("p");
  detail.className = "shader-ide-loading-detail";
  detail.setAttribute("data-ide-loading-card-detail", "");

  const meta = document.createElement("p");
  meta.className = "shader-ide-loading-meta";
  meta.setAttribute("data-ide-loading-card-meta", "");
  meta.hidden = true;

  header.append(indicator, title);
  card.append(header, detail, meta);
  return card;
}

function getLoadingCard(layout: LoadingLayout, taskId: string): HTMLElement | null {
  return layout.loadingStackEl.querySelector<HTMLElement>(
    `[${LOADING_CARD_TASK_ID_ATTR}="${escapeAttributeSelectorValue(taskId)}"]`,
  );
}

function syncLoadingContainerVisibility(layout: LoadingLayout): void {
  layout.loadingEl.hidden = !layout.loadingStackEl.firstElementChild;
}

function resortLoadingCards(layout: LoadingLayout): void {
  const cards = [...layout.loadingStackEl.querySelectorAll<HTMLElement>(`[${LOADING_CARD_TASK_ID_ATTR}]`)];
  cards.sort((left, right) => {
    const leftUpdatedAt = Number(left.getAttribute(LOADING_CARD_UPDATED_AT_ATTR) || 0);
    const rightUpdatedAt = Number(right.getAttribute(LOADING_CARD_UPDATED_AT_ATTR) || 0);
    return rightUpdatedAt - leftUpdatedAt;
  });
  layout.loadingStackEl.replaceChildren(...cards);
}

export function upsertLoadingPopupTask(
  layout: LoadingLayout,
  taskId: string,
  presetId: ViewerLoadingPopupPresetId,
  content: ViewerLoadingPopupContent,
): void {
  const card = getLoadingCard(layout, taskId) || createLoadingCard(taskId, presetId);
  card.setAttribute(LOADING_CARD_PRESET_ATTR, presetId);
  const titleEl = card.querySelector<HTMLElement>("[data-ide-loading-card-title]");
  const detailEl = card.querySelector<HTMLElement>("[data-ide-loading-card-detail]");
  const metaEl = card.querySelector<HTMLElement>("[data-ide-loading-card-meta]");
  if (!titleEl || !detailEl || !metaEl) {
    throw new Error(`Loading card markup is incomplete for task: ${taskId}`);
  }

  titleEl.textContent = content.title;
  detailEl.textContent = content.detail;
  const meta = String(content.meta || "").trim();
  metaEl.textContent = meta;
  metaEl.hidden = !meta;
  if (content.background) {
    card.setAttribute(LOADING_CARD_BACKGROUND_ATTR, "true");
  } else {
    card.removeAttribute(LOADING_CARD_BACKGROUND_ATTR);
  }
  card.setAttribute(LOADING_CARD_UPDATED_AT_ATTR, String(Date.now()));

  if (!card.parentElement) {
    layout.loadingStackEl.appendChild(card);
  }
  resortLoadingCards(layout);
  syncLoadingContainerVisibility(layout);
}

export function removeLoadingPopupTask(layout: LoadingLayout, taskId: string): void {
  const card = getLoadingCard(layout, taskId);
  if (card) {
    card.remove();
  }
  syncLoadingContainerVisibility(layout);
}

// Keep viewer status-message rules centralized so code/workspace modes stay consistent.
export function buildFileStatusMessage(
  fileId: string,
  lineCount: number,
  symbolSnapshot: ViewerSymbolSnapshot,
  locale: ViewerLocale,
): string {
  if (symbolSnapshot.projectSymbolsReady) {
    return getViewerText(locale, "status.file.symbolsReady", { fileId, lineCount });
  }
  if (symbolSnapshot.projectSymbolsFailed) {
    return getViewerText(locale, "status.file.symbolsUnavailable", { fileId, lineCount });
  }
  return getViewerText(locale, "status.file.symbolsLoading", { fileId, lineCount });
}
