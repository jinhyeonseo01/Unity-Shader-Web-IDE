import {
  DEFAULT_EDITOR_FONT_SIZE_PX,
  DEFAULT_EDITOR_ZOOM_PERCENT,
  EDITOR_ZOOM_STORAGE_KEY,
  MAX_EDITOR_ZOOM_PERCENT,
  MIN_EDITOR_FONT_SIZE_PX,
  MIN_EDITOR_ZOOM_PERCENT,
} from "./constants";

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

export function normalizeEditorZoomPercent(raw: unknown): number {
  if (raw === null || raw === undefined) return DEFAULT_EDITOR_ZOOM_PERCENT;
  if (typeof raw === "string" && raw.trim().length === 0) return DEFAULT_EDITOR_ZOOM_PERCENT;
  const parsed = typeof raw === "number" ? raw : Number(raw);
  if (!Number.isFinite(parsed)) return DEFAULT_EDITOR_ZOOM_PERCENT;
  return clamp(Math.round(parsed), MIN_EDITOR_ZOOM_PERCENT, MAX_EDITOR_ZOOM_PERCENT);
}

export function editorFontSizeFromZoomPercent(percent: number): number {
  return Math.max(
    MIN_EDITOR_FONT_SIZE_PX,
    Math.round((DEFAULT_EDITOR_FONT_SIZE_PX * percent) / DEFAULT_EDITOR_ZOOM_PERCENT),
  );
}

export function loadStoredEditorZoomPercent(): number {
  try {
    return normalizeEditorZoomPercent(window.localStorage.getItem(EDITOR_ZOOM_STORAGE_KEY));
  } catch {
    return DEFAULT_EDITOR_ZOOM_PERCENT;
  }
}

export function storeEditorZoomPercent(percent: number): void {
  try {
    window.localStorage.setItem(
      EDITOR_ZOOM_STORAGE_KEY,
      String(normalizeEditorZoomPercent(percent)),
    );
  } catch {
    // Ignore storage errors in private mode/restricted environments.
  }
}
