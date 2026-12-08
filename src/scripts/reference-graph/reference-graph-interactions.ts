import { SHADER_REFGRAPH_SET_ROOT_EVENT, type ShaderRefGraphSetRootDetail } from "../shader-ide/graph/events";
import { clamp } from "./reference-graph-core";
import {
  DEFAULT_MAX_DEPTH,
  DEFAULT_SIMULATION_ACTIVE_FPS,
  MAX_FORCE_LINK_DISTANCE,
  MAX_MAX_DEPTH,
  MAX_SIMULATION_ACTIVE_FPS,
  MIN_FORCE_LINK_DISTANCE,
  MIN_MAX_DEPTH,
  MIN_SIMULATION_ACTIVE_FPS,
  TOUCH_CONTEXT_CLICK_SUPPRESS_MS,
  ZOOM_BUTTON_FACTOR,
  TOUCH_LONG_PRESS_MOVE_THRESHOLD_PX,
  TOUCH_LONG_PRESS_MS,
  type TouchPinchState,
  type TouchPointerState,
  type GraphRuntimeState,
} from "./reference-graph-runtime-types";
import {
  applyCycleReferenceVisibility,
  clampSettingsPanelToViewport,
  closeSearchOverlay,
  closeSettingsOverlay,
  readRangePercent,
  renderSearchResults,
  resetGraphControls,
  selectNextRootFromHistory,
  selectPreviousRootFromHistory,
  selectRootFile,
  selectRootFromInteraction,
  setSearchOverlayOpen,
  setSettingsOverlayOpen,
  syncForceControlText,
  syncTabState,
} from "./reference-graph-controls";
import { syncReferenceGraphPersistedDatasetState } from "./reference-graph-persisted-state";
import {
  applyTouchPinch,
  boostInteractiveFrameRate,
  cancelActivePointerInteractions,
  centerViewportOnRoot,
  clearPinnedHover,
  createTouchPinchState,
  fitViewportToBounds,
  freezeSimulationMotion,
  markInteracting,
  performSecondaryPointerAction,
  reheatSimulation,
  renderGraph,
  resetViewportZoom,
  setHoveredNode,
  shouldClearPinnedHoverFromPointer,
  startPan,
  stopNodeDrag,
  stopPan,
  updateNodeDrag,
  updatePan,
  zoomViewportBy,
} from "./reference-graph-render";

// The zoom buttons sit on the canvas: presses on them are not pans, picks or fits.
function isOnZoomControls(state: GraphRuntimeState, target: EventTarget | null): boolean {
  return target instanceof Node && state.layout.zoomControlsEl.contains(target);
}
export function registerPanZoomHandlers(state: GraphRuntimeState): void {
  const canvasWrap = state.layout.canvasWrapEl;
  const activeTouches = new Map<number, TouchPointerState>();
  let pinchState: TouchPinchState | null = null;
  let longPressTimerId: number | null = null;
  let longPressPointerId: number | null = null;

  const clearLongPressTimer = () => {
    if (longPressTimerId !== null) {
      window.clearTimeout(longPressTimerId);
      longPressTimerId = null;
    }
    longPressPointerId = null;
  };

  const clearTouchPointer = (pointerId: number) => {
    activeTouches.delete(pointerId);
    if (longPressPointerId === pointerId) {
      clearLongPressTimer();
    }
  };

  const scheduleLongPress = (pointerId: number) => {
    clearLongPressTimer();
    const tracked = activeTouches.get(pointerId);
    if (!tracked || activeTouches.size !== 1) {
      return;
    }
    longPressPointerId = pointerId;
    longPressTimerId = window.setTimeout(() => {
      const activePointer = longPressPointerId !== null ? activeTouches.get(longPressPointerId) : null;
      if (!activePointer || activeTouches.size !== 1) {
        clearLongPressTimer();
        return;
      }
      const movedDistance = Math.hypot(
        activePointer.clientX - activePointer.startClientX,
        activePointer.clientY - activePointer.startClientY,
      );
      if (movedDistance >= TOUCH_LONG_PRESS_MOVE_THRESHOLD_PX) {
        clearLongPressTimer();
        return;
      }

      cancelActivePointerInteractions(state);
      performSecondaryPointerAction(state);
      state.lastTouchSecondaryActionAt = performance.now();
      clearLongPressTimer();
    }, TOUCH_LONG_PRESS_MS);
  };

  // Long-press dispatch can emit a follow-up click on release; swallow that click window.
  canvasWrap.addEventListener(
    "click",
    (event: MouseEvent) => {
      if (performance.now() - state.lastTouchSecondaryActionAt >= TOUCH_CONTEXT_CLICK_SUPPRESS_MS) {
        return;
      }
      event.preventDefault();
      event.stopPropagation();
    },
    { capture: true },
  );

  // Capture touch input before node-level handlers so long-press can mimic right-click without
  // disrupting existing mouse/pen interaction paths.
  canvasWrap.addEventListener(
    "pointerdown",
    (event: PointerEvent) => {
      if (event.pointerType !== "touch") return;
      if (isOnZoomControls(state, event.target)) return;

      activeTouches.set(event.pointerId, {
        startClientX: event.clientX,
        startClientY: event.clientY,
        clientX: event.clientX,
        clientY: event.clientY,
      });

      if (activeTouches.size >= 2) {
        clearLongPressTimer();
        cancelActivePointerInteractions(state);
        const touchIds = Array.from(activeTouches.keys());
        pinchState = createTouchPinchState(state, touchIds[0], touchIds[1], activeTouches);
        if (pinchState && applyTouchPinch(state, pinchState, activeTouches)) {
          boostInteractiveFrameRate(state);
        } else {
          markInteracting(state);
        }
        event.preventDefault();
        event.stopPropagation();
        return;
      }

      pinchState = null;
      scheduleLongPress(event.pointerId);
    },
    { capture: true },
  );

  canvasWrap.addEventListener(
    "pointermove",
    (event: PointerEvent) => {
      if (event.pointerType !== "touch") return;

      const tracked = activeTouches.get(event.pointerId);
      if (!tracked) return;
      tracked.clientX = event.clientX;
      tracked.clientY = event.clientY;

      if (longPressPointerId === event.pointerId) {
        const movedDistance = Math.hypot(
          tracked.clientX - tracked.startClientX,
          tracked.clientY - tracked.startClientY,
        );
        if (movedDistance >= TOUCH_LONG_PRESS_MOVE_THRESHOLD_PX) {
          clearLongPressTimer();
        }
      }

      if (activeTouches.size < 2) {
        return;
      }

      clearLongPressTimer();
      if (
        !pinchState ||
        !activeTouches.has(pinchState.pointerAId) ||
        !activeTouches.has(pinchState.pointerBId)
      ) {
        const touchIds = Array.from(activeTouches.keys());
        pinchState = createTouchPinchState(state, touchIds[0], touchIds[1], activeTouches);
      }

      if (pinchState && applyTouchPinch(state, pinchState, activeTouches)) {
        boostInteractiveFrameRate(state);
      } else {
        markInteracting(state);
      }
      event.preventDefault();
      event.stopPropagation();
    },
    { capture: true },
  );

  const stopTouchCaptureInteraction = (event: PointerEvent) => {
    if (event.pointerType !== "touch") return;
    clearTouchPointer(event.pointerId);
    if (activeTouches.size < 2) {
      pinchState = null;
    }
    if (activeTouches.size === 0) {
      clearLongPressTimer();
    }
  };

  canvasWrap.addEventListener("pointerup", stopTouchCaptureInteraction, { capture: true });
  canvasWrap.addEventListener("pointercancel", stopTouchCaptureInteraction, { capture: true });

  canvasWrap.addEventListener("mousedown", (event: MouseEvent) => {
    if (event.button === 1) {
      event.preventDefault();
    }
  });

  canvasWrap.addEventListener("auxclick", (event: MouseEvent) => {
    if (event.button === 1) {
      event.preventDefault();
    }
  });

  // Disable native browser context menu inside the graph surface.
  canvasWrap.addEventListener("contextmenu", (event: MouseEvent) => {
    event.preventDefault();
  });

  canvasWrap.addEventListener("pointerdown", (event: PointerEvent) => {
    if (event.defaultPrevented) return;
    if (isOnZoomControls(state, event.target)) return;

    if (event.button === 2) {
      performSecondaryPointerAction(state);
      event.preventDefault();
      return;
    }

    const target = event.target as Element | null;
    if (!target?.closest("[data-rg-node]") && shouldClearPinnedHoverFromPointer(event)) {
      clearPinnedHover(state);
      setHoveredNode(state, null);
    }
    startPan(state, event);
  });

  canvasWrap.addEventListener("pointermove", (event: PointerEvent) => {
    if (event.defaultPrevented) return;
    if (updateNodeDrag(state, event)) return;
    updatePan(state, event);
  });

  const stopPointerInteraction = (event: PointerEvent) => {
    if (event.defaultPrevented) return;
    stopNodeDrag(state, event);
    stopPan(state, event);
  };

  canvasWrap.addEventListener("pointerup", stopPointerInteraction);
  canvasWrap.addEventListener("pointercancel", stopPointerInteraction);
  canvasWrap.addEventListener("pointerleave", () => {
    setHoveredNode(state, null);
  });

  canvasWrap.addEventListener(
    "wheel",
    (event: WheelEvent) => {
      event.preventDefault();
      const rect = canvasWrap.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      // Proportional to the scroll distance, so a trackpad's many small deltas zoom as
      // smoothly as a wheel's few large ones; line-mode deltas count as 16 px a line.
      const deltaPx = event.deltaMode === 1 ? event.deltaY * 16 : event.deltaY;
      const zoomFactor = clamp(Math.exp(-deltaPx * 0.0015), 0.5, 2);
      zoomViewportBy(state, zoomFactor, event.clientX - rect.left, event.clientY - rect.top);
      markInteracting(state);
    },
    { passive: false },
  );

  canvasWrap.addEventListener("dblclick", (event: MouseEvent) => {
    const target = event.target as Element | null;
    if (target?.closest("[data-rg-node]")) return;
    if (isOnZoomControls(state, target)) return;
    freezeSimulationMotion(state);
    fitViewportToBounds(state);
  });

  state.layout.zoomInButton.addEventListener("click", () => {
    zoomViewportBy(state, ZOOM_BUTTON_FACTOR);
    markInteracting(state);
  });
  state.layout.zoomOutButton.addEventListener("click", () => {
    zoomViewportBy(state, 1 / ZOOM_BUTTON_FACTOR);
    markInteracting(state);
  });
  state.layout.zoomResetButton.addEventListener("click", () => {
    resetViewportZoom(state);
    markInteracting(state);
  });
  state.layout.zoomFitButton.addEventListener("click", () => {
    freezeSimulationMotion(state);
    fitViewportToBounds(state);
  });
  state.layout.zoomRootButton.addEventListener("click", () => {
    centerViewportOnRoot(state);
    markInteracting(state);
  });
}


function parseClampedInt(value: string, fallback: number, min: number, max: number): number {
  const parsed = Number.parseInt(value, 10);
  return clamp(Number.isFinite(parsed) ? parsed : fallback, min, max);
}

// Unified interaction bump for UI control changes (mark active + reheat).
function bumpSimulationFromControlInput(state: GraphRuntimeState, alpha = 0.52): void {
  boostInteractiveFrameRate(state);
  reheatSimulation(state, alpha);
}

// Bind 0..100 range input into a force tuning slot with shared redraw/reheat behavior.
function bindPercentForceControl(
  state: GraphRuntimeState,
  input: HTMLInputElement,
  applyValue: (value: number) => void,
): void {
  input.addEventListener("input", () => {
    applyValue(readRangePercent(input));
    syncReferenceGraphPersistedDatasetState(state);
    syncForceControlText(state);
    bumpSimulationFromControlInput(state);
  });
}

// Bind UI events for search/toggles/controls and outside-click overlay handling.
export function registerUiHandlers(state: GraphRuntimeState): void {
  const scheduleSettingsPanelClamp = () => {
    if (!state.settingsPanelOpen) return;
    window.requestAnimationFrame(() => {
      clampSettingsPanelToViewport(state);
    });
  };

  window.addEventListener("resize", scheduleSettingsPanelClamp, { passive: true });
  window.visualViewport?.addEventListener("resize", scheduleSettingsPanelClamp);
  window.visualViewport?.addEventListener("scroll", scheduleSettingsPanelClamp);

  state.root.addEventListener(SHADER_REFGRAPH_SET_ROOT_EVENT, (event: Event) => {
    const detail = (event as CustomEvent<ShaderRefGraphSetRootDetail>).detail || {};
    const fileId = String(detail.fileId || "").trim();
    if (!fileId) return;
    selectRootFile(state, fileId, {
      resetViewport: detail.resetViewport ?? true,
      syncUrl: detail.syncUrl ?? true,
      interactionBoost: detail.interactionBoost ?? true,
      historyMode: detail.historyMode ?? "push",
    });
  });

  document.addEventListener("pointerdown", (event: PointerEvent) => {
    const target = event.target as Node | null;
    const targetElement = target instanceof Element ? target : null;
    const clickedNode = Boolean(targetElement?.closest("[data-rg-node]"));
    if (!clickedNode && shouldClearPinnedHoverFromPointer(event)) {
      clearPinnedHover(state);
      setHoveredNode(state, null);
    }
    if (target && state.layout.searchControlsEl.contains(target)) {
      return;
    }
    if (target && state.layout.cornerControlsEl.contains(target)) {
      return;
    }
    closeSearchOverlay(state);
    closeSettingsOverlay(state);
  });

  // Esc closes the open panel and gives focus back to the button that opened it.
  document.addEventListener("keydown", (event: KeyboardEvent) => {
    if (event.key !== "Escape" || event.defaultPrevented) return;
    if (state.settingsPanelOpen) {
      closeSettingsOverlay(state);
      state.layout.settingsToggleButton.focus();
      event.preventDefault();
      return;
    }
    if (state.searchPanelOpen) {
      closeSearchOverlay(state);
      state.layout.searchToggleButton.focus();
      event.preventDefault();
    }
  });

  state.layout.searchControlsEl.addEventListener("focusin", () => {
    const target = document.activeElement as Element | null;
    if (target?.closest("[data-rg-toggle-search]")) return;
    setSearchOverlayOpen(state, true);
  });
  state.layout.searchControlsEl.addEventListener("focusout", (event: FocusEvent) => {
    const next = event.relatedTarget as Node | null;
    if (next && state.layout.searchControlsEl.contains(next)) return;
    closeSearchOverlay(state);
  });

  state.layout.searchInputEl.addEventListener("input", () => {
    state.searchQuery = state.layout.searchInputEl.value;
    renderSearchResults(state);
    setSearchOverlayOpen(state, true);
  });

  state.layout.searchInputEl.addEventListener("keydown", (event: KeyboardEvent) => {
    if (event.key === "Escape") {
      state.searchQuery = "";
      state.layout.searchInputEl.value = "";
      renderSearchResults(state);
      closeSearchOverlay(state);
      state.layout.searchToggleButton.focus();
      event.preventDefault();
      return;
    }
    if (event.key !== "Enter") return;
    event.preventDefault();
    const first = state.lastSearchResults[0];
    if (!first) return;
    selectRootFromInteraction(state, first.fileId, { resetViewport: true, freezeMotion: true });
  });

  state.layout.searchToggleButton.addEventListener("click", () => {
    const nextOpen = !state.searchPanelOpen;
    if (!nextOpen) {
      closeSearchOverlay(state);
      return;
    }
    // Open search from compact button mode and immediately focus the input.
    setSearchOverlayOpen(state, true);
    window.requestAnimationFrame(() => {
      state.layout.searchInputEl.focus();
    });
  });

  state.layout.resetControlsButton.addEventListener("click", () => {
    resetGraphControls(state);
  });
  state.layout.historyBackButton.addEventListener("click", () => {
    selectPreviousRootFromHistory(state);
  });
  state.layout.historyForwardButton.addEventListener("click", () => {
    selectNextRootFromHistory(state);
  });

  for (const button of state.layout.directionButtons) {
    button.addEventListener("click", () => {
      const next = button.dataset.rgDirection;
      if (next !== "downstream" && next !== "upstream") return;
      if (next === state.direction) return;
      boostInteractiveFrameRate(state);
      state.direction = next;
      state.previousPrimaryByChild.clear();
      syncReferenceGraphPersistedDatasetState(state);
      syncTabState(state);
      renderGraph(state, { resetViewport: true });
    });
  }

  state.layout.cycleReferenceToggleButton.addEventListener("click", () => {
    state.showCycleReferences = !state.showCycleReferences;
    syncReferenceGraphPersistedDatasetState(state);
    syncTabState(state);
    applyCycleReferenceVisibility(state);
  });
  state.layout.settingsToggleButton.addEventListener("click", () => {
    setSettingsOverlayOpen(state, !state.settingsPanelOpen);
  });

  for (const button of state.layout.typeButtons) {
    button.addEventListener("click", () => {
      const next = button.dataset.rgFileType;
      if (next !== "all" && next !== "shader" && next !== "hlsl" && next !== "compute") return;
      if (next === state.fileTypeFilter) return;
      state.fileTypeFilter = next;
      syncReferenceGraphPersistedDatasetState(state);
      syncTabState(state);
      renderSearchResults(state);
    });
  }

  state.layout.depthRangeEl.addEventListener("input", () => {
    const nextDepth = parseClampedInt(
      state.layout.depthRangeEl.value,
      DEFAULT_MAX_DEPTH,
      MIN_MAX_DEPTH,
      MAX_MAX_DEPTH,
    );
    if (nextDepth === state.maxDepth) return;
    state.maxDepth = nextDepth;
    syncReferenceGraphPersistedDatasetState(state);
    syncForceControlText(state);
    boostInteractiveFrameRate(state);
    renderGraph(state, { resetViewport: true });
    renderSearchResults(state);
  });
  state.layout.frameRateRangeEl.addEventListener("input", () => {
    const nextFps = parseClampedInt(
      state.layout.frameRateRangeEl.value,
      DEFAULT_SIMULATION_ACTIVE_FPS,
      MIN_SIMULATION_ACTIVE_FPS,
      MAX_SIMULATION_ACTIVE_FPS,
    );
    if (nextFps === state.simulationActiveFps) return;
    state.simulationActiveFps = nextFps;
    syncReferenceGraphPersistedDatasetState(state);
    syncForceControlText(state);
    bumpSimulationFromControlInput(state, 0.34);
  });

  bindPercentForceControl(state, state.layout.centerRangeEl, (value) => {
    state.forceTuning.center = value;
  });
  bindPercentForceControl(state, state.layout.repulsionRangeEl, (value) => {
    state.forceTuning.repulsion = value;
  });
  bindPercentForceControl(state, state.layout.linkRangeEl, (value) => {
    state.forceTuning.link = value;
  });
  bindPercentForceControl(state, state.layout.radialRangeEl, (value) => {
    state.forceTuning.radial = value;
  });
  state.layout.linkDistanceRangeEl.addEventListener("input", () => {
    const raw = Number.parseFloat(state.layout.linkDistanceRangeEl.value);
    state.forceTuning.linkDistance = clamp(
      (Number.isFinite(raw) ? raw : 100) / 100,
      MIN_FORCE_LINK_DISTANCE,
      MAX_FORCE_LINK_DISTANCE,
    );
    syncReferenceGraphPersistedDatasetState(state);
    syncForceControlText(state);
    bumpSimulationFromControlInput(state);
  });

  window.addEventListener("resize", () => {
    if (!state.currentLayout) return;
    fitViewportToBounds(state);
  });

}


