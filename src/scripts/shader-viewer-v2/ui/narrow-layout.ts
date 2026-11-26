// Narrow (phone / small tablet) layout helpers (2026-11-27). Below this width
// the panels stack above the editor, so the code area only gets the room the
// panels leave. Panels start collapsed there and close again after a pick.

export const NARROW_LAYOUT_QUERY = "(max-width: 980px)";

export function isNarrowLayout(): boolean {
  return typeof window !== "undefined" && typeof window.matchMedia === "function"
    && window.matchMedia(NARROW_LAYOUT_QUERY).matches;
}

/** After choosing a file or symbol in an open side panel on a narrow screen,
 *  close the panel (through its own toggle) so the code shows. */
export function closePanelAfterPickOnNarrowLayout(toggleEl: HTMLElement, collapsed: boolean): void {
  if (collapsed || !isNarrowLayout()) return;
  toggleEl.click();
}
