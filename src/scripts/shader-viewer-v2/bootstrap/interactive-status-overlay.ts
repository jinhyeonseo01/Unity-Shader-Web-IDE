import type { RuntimeState, ProgressiveInteractiveKind, ProgressiveInteractivePhase } from "./runtime-state";

type TextFn = (
  state: RuntimeState,
  key: string,
  params?: Record<string, string | number>,
) => string;

type OverlayPosition = {
  lineNumber: number;
  column: number;
};

type OverlayWidgetRecord = {
  widget: {
    getId: () => string;
    getDomNode: () => HTMLElement;
    getPosition: () => { position: OverlayPosition; preference: number[] } | null;
    allowEditorOverflow?: boolean;
    suppressMouseDown?: boolean;
  };
  node: HTMLElement;
  labelEl: HTMLElement;
  spinnerEl: HTMLElement;
  position: OverlayPosition | null;
};

export type InteractiveStatusOverlayController = {
  show: (
    kind: ProgressiveInteractiveKind,
    position: OverlayPosition,
    phase: ProgressiveInteractivePhase,
  ) => void;
  hide: (kind: ProgressiveInteractiveKind) => void;
  hideAll: () => void;
};

function normalizePosition(position: OverlayPosition): OverlayPosition {
  return {
    lineNumber: Math.max(1, Math.floor(Number(position?.lineNumber || 1))),
    column: Math.max(1, Math.floor(Number(position?.column || 1))),
  };
}

function getPhaseText(
  state: RuntimeState,
  text: TextFn,
  kind: ProgressiveInteractiveKind,
  phase: ProgressiveInteractivePhase,
): string {
  if (phase === "pending-precise") {
    const key = kind === "hover"
      ? "interactive.progressive.hover.pending"
      : kind === "completion"
        ? "interactive.progressive.completion.pending"
        : "interactive.progressive.signature.pending";
    return text(state, key);
  }
  return text(
    state,
    phase === "precise-active" ? "interactive.progressive.status.precise" : "interactive.progressive.status.fast",
  );
}

function getPositionPreferences(
  state: RuntimeState,
  kind: ProgressiveInteractiveKind,
): number[] {
  const preferences = state.monaco.editor.ContentWidgetPositionPreference;
  if (kind === "hover") {
    return [preferences.BELOW, preferences.ABOVE];
  }
  return [preferences.ABOVE, preferences.BELOW];
}

export function createInteractiveStatusOverlayController(
  state: RuntimeState,
  deps: { text: TextFn },
): InteractiveStatusOverlayController {
  const widgets = new Map<ProgressiveInteractiveKind, OverlayWidgetRecord>();

  function ensureWidget(kind: ProgressiveInteractiveKind): OverlayWidgetRecord {
    const existing = widgets.get(kind);
    if (existing) {
      return existing;
    }
    const node = document.createElement("div");
    node.className = "shader-viewer-v2-interactive-status";
    node.dataset.kind = kind;
    node.hidden = true;

    const spinnerEl = document.createElement("span");
    spinnerEl.className = "shader-viewer-v2-inline-spinner";
    spinnerEl.setAttribute("aria-hidden", "true");

    const labelEl = document.createElement("span");
    labelEl.className = "shader-viewer-v2-interactive-status__label";

    node.append(spinnerEl, labelEl);

    const record: OverlayWidgetRecord = {
      node,
      labelEl,
      spinnerEl,
      position: null,
      widget: {
        getId: () => `shader-viewer-v2-interactive-status-${kind}`,
        getDomNode: () => node,
        getPosition: () => {
          if (!record.position) return null;
          return {
            position: record.position,
            preference: getPositionPreferences(state, kind),
          };
        },
        allowEditorOverflow: true,
        suppressMouseDown: true,
      },
    };
    state.editor.addContentWidget(record.widget);
    widgets.set(kind, record);
    return record;
  }

  function show(
    kind: ProgressiveInteractiveKind,
    position: OverlayPosition,
    phase: ProgressiveInteractivePhase,
  ): void {
    if (!state.preciseBranchTrackingEnabled) return;
    const record = ensureWidget(kind);
    record.position = normalizePosition(position);
    record.node.hidden = false;
    record.node.dataset.phase = phase;
    record.spinnerEl.hidden = phase !== "pending-precise";
    record.labelEl.textContent = getPhaseText(state, deps.text, kind, phase);
    state.editor.layoutContentWidget(record.widget);
  }

  function hide(kind: ProgressiveInteractiveKind): void {
    const record = widgets.get(kind);
    if (!record) return;
    record.position = null;
    record.node.hidden = true;
    state.editor.layoutContentWidget(record.widget);
  }

  function hideAll(): void {
    hide("hover");
    hide("completion");
    hide("signature");
  }

  return {
    show,
    hide,
    hideAll,
  };
}
