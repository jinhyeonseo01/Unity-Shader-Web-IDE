export function mountSidebarResizeHandle(): void {
  const sidebarColumn = document.querySelector<HTMLElement>("[data-docs-sidebar-column]");
  const resizeHandle = document.querySelector<HTMLElement>("[data-sidebar-resize-handle]");
  if (!sidebarColumn || !resizeHandle) return;

  const html = document.documentElement;
  const style = getComputedStyle(html);
  const minRem = Number.parseFloat(style.getPropertyValue("--docs-sidebar-width-min")) || 22;
  const maxRem = Number.parseFloat(style.getPropertyValue("--docs-sidebar-width-max")) || 27.6;
  const storageKey = "docs.sidebar.width.rem";
  const resizeHintDismissStorageKey = "docs.sidebar.resize.hint.dismissed";
  const resizeHintDurationMs = 5200;

  const clampRem = (value: number) => Math.min(maxRem, Math.max(minRem, value));
  const roundRem = (value: number) => Math.round(value * 100) / 100;
  const pxToRem = (px: number) => {
    const rootFontPx = Number.parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
    return px / rootFontPx;
  };
  let resizeHintTimer: number | null = null;

  const hideResizeHint = (persistDismiss: boolean) => {
    if (resizeHintTimer !== null) {
      window.clearTimeout(resizeHintTimer);
      resizeHintTimer = null;
    }
    html.classList.remove("show-sidebar-resize-hint");
    if (!persistDismiss) return;
    try {
      localStorage.setItem(resizeHintDismissStorageKey, "1");
    } catch {
      // Ignore storage errors in restricted contexts.
    }
  };

  const shouldShowResizeHint = (): boolean => {
    try {
      return localStorage.getItem(resizeHintDismissStorageKey) !== "1";
    } catch {
      return true;
    }
  };

  const readSavedWidth = (): number | null => {
    try {
      const raw = localStorage.getItem(storageKey);
      if (!raw) return null;
      const parsed = Number(raw);
      if (!Number.isFinite(parsed)) return null;
      return clampRem(parsed);
    } catch {
      return null;
    }
  };

  const saveWidth = (value: number) => {
    try {
      localStorage.setItem(storageKey, String(roundRem(value)));
    } catch {
      // Ignore storage errors in restricted contexts.
    }
  };

  const applyWidth = (value: number) => {
    const next = roundRem(clampRem(value));
    html.style.setProperty("--docs-sidebar-width", `${next}rem`);
    return next;
  };

  const savedWidth = readSavedWidth();
  if (savedWidth !== null) {
    applyWidth(savedWidth);
  }
  if (shouldShowResizeHint()) {
    html.classList.add("show-sidebar-resize-hint");
    resizeHintTimer = window.setTimeout(() => {
      hideResizeHint(false);
    }, resizeHintDurationMs);
  }

  let pointerId: number | null = null;
  let startX = 0;
  let startWidthRem = 0;
  let currentWidthRem = savedWidth;

  const stopDragging = () => {
    if (pointerId === null) return;
    pointerId = null;
    html.classList.remove("is-sidebar-resizing");
    if (typeof currentWidthRem === "number" && Number.isFinite(currentWidthRem)) {
      saveWidth(currentWidthRem);
    }
  };

  resizeHandle.addEventListener("pointerdown", (event: PointerEvent) => {
    if (event.button !== 0 || pointerId !== null) return;
    hideResizeHint(true);
    pointerId = event.pointerId;
    startX = event.clientX;
    startWidthRem = pxToRem(sidebarColumn.getBoundingClientRect().width);
    currentWidthRem = startWidthRem;
    html.classList.add("is-sidebar-resizing");
    resizeHandle.setPointerCapture(event.pointerId);
    event.preventDefault();
  });

  resizeHandle.addEventListener("pointermove", (event: PointerEvent) => {
    if (pointerId === null || event.pointerId !== pointerId) return;
    const deltaX = event.clientX - startX;
    currentWidthRem = applyWidth(startWidthRem + pxToRem(deltaX));
  });

  resizeHandle.addEventListener("pointerup", (event: PointerEvent) => {
    if (pointerId === null || event.pointerId !== pointerId) return;
    if (resizeHandle.hasPointerCapture(event.pointerId)) {
      resizeHandle.releasePointerCapture(event.pointerId);
    }
    stopDragging();
  });

  resizeHandle.addEventListener("pointercancel", (event: PointerEvent) => {
    if (pointerId === null || event.pointerId !== pointerId) return;
    if (resizeHandle.hasPointerCapture(event.pointerId)) {
      resizeHandle.releasePointerCapture(event.pointerId);
    }
    stopDragging();
  });
}
