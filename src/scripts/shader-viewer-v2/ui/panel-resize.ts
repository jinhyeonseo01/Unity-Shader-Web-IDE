// Width handles on the right edge of the file and outline panels (plan §9 R4
// follow-up). Dragging sets --svv2-files-width / --svv2-outline-width on the
// shell; double-click restores the default. Widths are kept per browser.
// Collapsed panels hide their handle (CSS).

const LIMITS = { files: [180, 640], outline: [160, 560] } as const;
const STORAGE_KEY = "shader-viewer-v2.layout.panel-widths.v1";

type PanelName = keyof typeof LIMITS;

function readWidths(): Partial<Record<PanelName, number>> {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}") as Partial<Record<PanelName, number>>;
  } catch {
    return {};
  }
}

function writeWidths(widths: Partial<Record<PanelName, number>>): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(widths));
  } catch {
    // storage unavailable: the width lasts for this page only
  }
}

const cssVar = (name: PanelName) => `--svv2-${name}-width`;

export function mountPanelResizers(shellEl: HTMLElement, panels: Record<PanelName, HTMLElement>, labels: { resize: string }): void {
  const widths = readWidths();
  for (const name of Object.keys(LIMITS) as PanelName[]) {
    const saved = widths[name];
    if (saved) shellEl.style.setProperty(cssVar(name), `${saved}px`);

    const panel = panels[name];
    const handle = document.createElement("div");
    handle.className = "shader-viewer-v2-panel-resizer";
    handle.setAttribute("role", "separator");
    handle.setAttribute("aria-orientation", "vertical");
    handle.setAttribute("aria-label", labels.resize);
    handle.title = labels.resize;
    handle.tabIndex = 0;
    panel.appendChild(handle);

    const apply = (px: number) => {
      const [min, max] = LIMITS[name];
      const width = Math.round(Math.max(min, Math.min(max, px)));
      shellEl.style.setProperty(cssVar(name), `${width}px`);
      widths[name] = width;
      return width;
    };

    handle.addEventListener("pointerdown", (event) => {
      event.preventDefault();
      handle.setPointerCapture(event.pointerId);
      const left = panel.getBoundingClientRect().left;
      shellEl.classList.add("is-resizing");
      const move = (e: PointerEvent) => apply(e.clientX - left);
      const up = () => {
        handle.removeEventListener("pointermove", move);
        handle.removeEventListener("pointerup", up);
        handle.removeEventListener("pointercancel", up);
        shellEl.classList.remove("is-resizing");
        writeWidths(widths);
        window.dispatchEvent(new Event("resize")); // Monaco relayout
      };
      handle.addEventListener("pointermove", move);
      handle.addEventListener("pointerup", up);
      handle.addEventListener("pointercancel", up);
    });
    handle.addEventListener("dblclick", () => {
      shellEl.style.removeProperty(cssVar(name));
      delete widths[name];
      writeWidths(widths);
      window.dispatchEvent(new Event("resize"));
    });
    handle.addEventListener("keydown", (event) => {
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      event.preventDefault();
      apply(panel.getBoundingClientRect().width + (event.key === "ArrowRight" ? 16 : -16));
      writeWidths(widths);
      window.dispatchEvent(new Event("resize"));
    });
  }
}
