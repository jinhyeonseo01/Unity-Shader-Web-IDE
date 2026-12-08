import {
  DEFAULT_EDITOR_FONT_SIZE_PX,
  DEFAULT_EDITOR_ZOOM_PERCENT,
  EDITOR_ZOOM_NARROW_STORAGE_KEY,
  EDITOR_ZOOM_PRESETS,
  EDITOR_ZOOM_STORAGE_KEY,
  MAX_EDITOR_ZOOM_PERCENT,
  MIN_EDITOR_FONT_SIZE_PX,
  MIN_EDITOR_ZOOM_PERCENT,
  NARROW_DEFAULT_EDITOR_ZOOM_PERCENT,
} from "./constants";
import { isNarrowLayout } from "../ui/narrow-layout";

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

/** The zoom this screen starts with and returns to on reset: 65% on narrow screens, else 100%. */
export function defaultEditorZoomPercent(): number {
  return isNarrowLayout() ? NARROW_DEFAULT_EDITOR_ZOOM_PERCENT : DEFAULT_EDITOR_ZOOM_PERCENT;
}

export function normalizeEditorZoomPercent(raw: unknown, fallback = defaultEditorZoomPercent()): number {
  if (raw === null || raw === undefined) return fallback;
  if (typeof raw === "string" && raw.trim().length === 0) return fallback;
  const parsed = typeof raw === "number" ? raw : Number(raw);
  if (!Number.isFinite(parsed)) return fallback;
  return clamp(Math.round(parsed), MIN_EDITOR_ZOOM_PERCENT, MAX_EDITOR_ZOOM_PERCENT);
}

/** The next preset above (direction 1) or below (-1) the current zoom; the same zoom at either end. */
export function stepEditorZoomPercent(current: number, direction: 1 | -1): number {
  if (direction > 0) return EDITOR_ZOOM_PRESETS.find((preset) => preset > current) ?? MAX_EDITOR_ZOOM_PERCENT;
  return [...EDITOR_ZOOM_PRESETS].reverse().find((preset) => preset < current) ?? MIN_EDITOR_ZOOM_PERCENT;
}

/** Half-pixel font sizes, so the smaller presets stay distinct. */
export function editorFontSizeFromZoomPercent(percent: number): number {
  return Math.max(
    MIN_EDITOR_FONT_SIZE_PX,
    Math.round((DEFAULT_EDITOR_FONT_SIZE_PX * percent * 2) / DEFAULT_EDITOR_ZOOM_PERCENT) / 2,
  );
}

const zoomStorageKey = () => (isNarrowLayout() ? EDITOR_ZOOM_NARROW_STORAGE_KEY : EDITOR_ZOOM_STORAGE_KEY);

export function loadStoredEditorZoomPercent(): number {
  try {
    return normalizeEditorZoomPercent(window.localStorage.getItem(zoomStorageKey()));
  } catch {
    return defaultEditorZoomPercent();
  }
}

/** Forget the zoom of both widths (settings reset): each starts at its default again. */
export function clearStoredEditorZoomPercents(): void {
  try {
    window.localStorage.removeItem(EDITOR_ZOOM_STORAGE_KEY);
    window.localStorage.removeItem(EDITOR_ZOOM_NARROW_STORAGE_KEY);
  } catch {
    // Ignore storage errors in private mode/restricted environments.
  }
}

export function storeEditorZoomPercent(percent: number): void {
  try {
    window.localStorage.setItem(zoomStorageKey(), String(normalizeEditorZoomPercent(percent)));
  } catch {
    // Ignore storage errors in private mode/restricted environments.
  }
}
