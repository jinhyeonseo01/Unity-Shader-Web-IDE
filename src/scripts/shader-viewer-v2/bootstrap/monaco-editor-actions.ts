import {
  DEFAULT_EDITOR_ZOOM_PERCENT,
  DEFINITION_NAV_COMMAND_IDS,
  EDITOR_ZOOM_STEP_PERCENT,
} from "./constants";
import type { ProgressiveInteractionController } from "./progressive-interaction-controller";
import type {
  DefinitionNavigationSource,
  MonacoCommandService,
  RuntimeState,
} from "./runtime-state";

export function createMonacoEditorActions(
  state: RuntimeState,
  deps: {
    editorDocument: {
      flushPendingDocumentUpdate: (fileId: string) => Promise<void>;
      navigateHistory: (direction: "back" | "forward") => Promise<void>;
      updateNavigationButtons: () => void;
    };
    workbench: {
      isEditorEditableContext: () => boolean;
      focusFilesSearch: () => void;
      closeFileTab: (fileId: string) => Promise<void>;
    };
    highlight: {
      setPopoverOpen: (open: boolean) => void;
    };
    progressive: ProgressiveInteractionController;
    strictNavigation: {
      runGoToDefinitionFromEditor: (source: DefinitionNavigationSource) => Promise<void>;
    };
    text: (
      state: RuntimeState,
      key: string,
      params?: Record<string, string | number>,
    ) => string;
    setStatus: (state: RuntimeState, text: string) => void;
    scheduleActiveFileStatusRefresh: (delayMs: number) => void;
    setEditorZoomPercent: (nextPercent: number, options: { persist: boolean }) => void;
    syncEditorZoomUi: () => void;
  },
) {
  const MOBILE_EDITOR_TOUCH_BREAKPOINT_QUERY = "(max-width: 980px)";
  const MOBILE_SCROLL_TO_TYPE_THRESHOLD_PX = 14;
  const MOBILE_SCROLL_TO_TYPE_SUPPRESSION_MS = 260;

  function registerEditorCommands(): void {
    const monaco = state.monaco;
    const runEditorAction = (actionId: string, payload: unknown = null) => {
      state.editor.trigger("keyboard", actionId, payload);
    };
    const syncCursorToPosition = (position: { lineNumber: number; column: number } | null | undefined): void => {
      if (!position) return;
      state.editor.setPosition(position);
      state.editor.setSelection({
        startLineNumber: position.lineNumber,
        startColumn: position.column,
        endLineNumber: position.lineNumber,
        endColumn: position.column,
      });
      state.editor.focus();
    };
    const runGoToDefinition = (source: DefinitionNavigationSource) => {
      void deps.strictNavigation.runGoToDefinitionFromEditor(source);
    };
    const runSave = async () => {
      const model = state.editor.getModel();
      if (!model) return;
      const fileId = String(state.documentState.currentFileId || "");
      if (!fileId) return;
      await deps.editorDocument.flushPendingDocumentUpdate(fileId);
      deps.setStatus(state, deps.text(state, "status.session.saved", { fileId }));
      deps.scheduleActiveFileStatusRefresh(1300);
    };
    const runExport = () => {
      state.layout.exportButtonEl.click();
    };
    const runFind = () => runEditorAction("actions.find");
    const runReplace = () => {
      if (!deps.workbench.isEditorEditableContext()) return;
      runEditorAction("editor.action.startFindReplaceAction");
    };
    const runGoToLine = () => runEditorAction("editor.action.gotoLine");
    const runQuickCommand = () => runEditorAction("editor.action.quickCommand");
    const runPeekDefinition = () => runEditorAction("editor.action.peekDefinition");
    const runFindReferences = () => runEditorAction("editor.action.referenceSearch.trigger");
    const runToggleComment = () => {
      if (!deps.workbench.isEditorEditableContext()) return;
      runEditorAction("editor.action.commentLine");
    };
    const runMoveLineUp = () => {
      if (!deps.workbench.isEditorEditableContext()) return;
      runEditorAction("editor.action.moveLinesUpAction");
    };
    const runMoveLineDown = () => {
      if (!deps.workbench.isEditorEditableContext()) return;
      runEditorAction("editor.action.moveLinesDownAction");
    };
    const runCopyLineUp = () => {
      if (!deps.workbench.isEditorEditableContext()) return;
      runEditorAction("editor.action.copyLinesUpAction");
    };
    const runCopyLineDown = () => {
      if (!deps.workbench.isEditorEditableContext()) return;
      runEditorAction("editor.action.copyLinesDownAction");
    };
    const runDeleteLine = () => {
      if (!deps.workbench.isEditorEditableContext()) return;
      runEditorAction("editor.action.deleteLines");
    };
    const runZoomIn = () => deps.setEditorZoomPercent(state.codeZoomPercent + EDITOR_ZOOM_STEP_PERCENT, { persist: true });
    const runZoomOut = () => deps.setEditorZoomPercent(state.codeZoomPercent - EDITOR_ZOOM_STEP_PERCENT, { persist: true });
    const runZoomReset = () => deps.setEditorZoomPercent(DEFAULT_EDITOR_ZOOM_PERCENT, { persist: true });
    const runFocusFilesSearch = () => deps.workbench.focusFilesSearch();
    const runCloseCurrentTab = () => {
      const currentFileId = state.documentState.currentFileId;
      if (!currentFileId) return;
      void deps.workbench.closeFileTab(currentFileId);
    };
    const runUndo = () => {
      if (!deps.workbench.isEditorEditableContext()) return;
      state.editor.trigger("keyboard", "undo", null);
    };
    const runRedo = () => {
      if (!deps.workbench.isEditorEditableContext()) return;
      state.editor.trigger("keyboard", "redo", null);
    };

    const installDefinitionCommandBridge = (): void => {
      const definitionCommandIds = new Set<string>(DEFINITION_NAV_COMMAND_IDS);
      const commandService = ((state.editor as any)?._commandService || null) as MonacoCommandService | null;
      if (!commandService || typeof commandService.executeCommand !== "function") {
        return;
      }
      if (commandService.__svv2DefinitionBridgeInstalled) return;
      const originalExecuteCommand = commandService.executeCommand.bind(commandService);
      commandService.executeCommand = (commandId: string, ...args: unknown[]) => {
        if (definitionCommandIds.has(String(commandId || ""))) {
          runGoToDefinition("editor-context-menu");
          return Promise.resolve(undefined);
        }
        return originalExecuteCommand(commandId, ...args);
      };
      commandService.__svv2DefinitionBridgeInstalled = true;
    };
    installDefinitionCommandBridge();

    const clearHoverIfPositionChanged = (position: { lineNumber?: number; column?: number } | null | undefined) => {
      const hoverSession = deps.progressive.progressiveSessions.getCurrent("hover");
      if (!hoverSession) return;
      const lineNumber = Number(position?.lineNumber || 0);
      const column = Number(position?.column || 0);
      if (hoverSession.line !== lineNumber || hoverSession.col !== column) {
        deps.progressive.clearProgressiveKind("hover");
      }
    };

    if (typeof state.editor.onDidBlurEditorWidget === "function") {
      state.editor.onDidBlurEditorWidget(() => {
        deps.progressive.clearAllProgressive();
      });
    }
    if (typeof state.editor.onDidChangeModel === "function") {
      state.editor.onDidChangeModel(() => {
        deps.progressive.clearAllProgressive();
      });
    }
    if (typeof state.editor.onDidChangeModelContent === "function") {
      state.editor.onDidChangeModelContent(() => {
        deps.progressive.clearAllProgressive();
      });
    }
    if (typeof state.editor.onDidChangeCursorPosition === "function") {
      state.editor.onDidChangeCursorPosition((event: any) => {
        const current = event?.position || null;
        const completionSession = deps.progressive.progressiveSessions.getCurrent("completion");
        if (completionSession && (completionSession.line !== Number(current?.lineNumber || 0) || completionSession.col !== Number(current?.column || 0))) {
          deps.progressive.clearProgressiveKind("completion");
        }
        const signatureSession = deps.progressive.progressiveSessions.getCurrent("signature");
        if (signatureSession && (signatureSession.line !== Number(current?.lineNumber || 0) || signatureSession.col !== Number(current?.column || 0))) {
          deps.progressive.clearProgressiveKind("signature");
        }
        clearHoverIfPositionChanged(current);
      });
    }
    if (typeof state.editor.onMouseMove === "function") {
      state.editor.onMouseMove((event: any) => {
        clearHoverIfPositionChanged(event?.target?.position || null);
      });
    }
    if (typeof state.editor.onMouseLeave === "function") {
      state.editor.onMouseLeave(() => {
        deps.progressive.clearProgressiveKind("hover");
      });
    }

    const editorDomNode = state.editor.getDomNode?.() as HTMLElement | null;
    if (editorDomNode) {
      const mobileTouchQuery = window.matchMedia(MOBILE_EDITOR_TOUCH_BREAKPOINT_QUERY);
      let activeTouchGesture: {
        pointerId: number;
        startX: number;
        startY: number;
        movedVertically: boolean;
      } | null = null;
      let suppressTouchTypingUntil = 0;

      const shouldGuardMobileTouchTyping = () => mobileTouchQuery.matches;
      const blurEditorTouchTarget = () => {
        const activeEl = document.activeElement;
        if (activeEl instanceof HTMLElement && editorDomNode.contains(activeEl)) {
          activeEl.blur();
        }
        const inputArea = editorDomNode.querySelector<HTMLTextAreaElement>("textarea.inputarea");
        inputArea?.blur();
      };
      const suppressMobileTouchTyping = () => {
        suppressTouchTypingUntil = Date.now() + MOBILE_SCROLL_TO_TYPE_SUPPRESSION_MS;
        blurEditorTouchTarget();
      };
      const isTouchTypingSuppressed = () => Date.now() < suppressTouchTypingUntil;

      editorDomNode.addEventListener("pointerdown", (event) => {
        if (event.pointerType !== "touch" || !shouldGuardMobileTouchTyping()) return;
        activeTouchGesture = {
          pointerId: event.pointerId,
          startX: event.clientX,
          startY: event.clientY,
          movedVertically: false,
        };
      }, true);

      editorDomNode.addEventListener("pointermove", (event) => {
        if (event.pointerType !== "touch" || !shouldGuardMobileTouchTyping() || !activeTouchGesture) return;
        if (activeTouchGesture.pointerId !== event.pointerId || activeTouchGesture.movedVertically) return;
        const deltaX = Math.abs(event.clientX - activeTouchGesture.startX);
        const deltaY = Math.abs(event.clientY - activeTouchGesture.startY);
        if (deltaY < MOBILE_SCROLL_TO_TYPE_THRESHOLD_PX || deltaY <= deltaX) return;
        activeTouchGesture.movedVertically = true;
        suppressMobileTouchTyping();
      }, { capture: true, passive: true });

      const finishTouchGesture = (event: PointerEvent) => {
        if (event.pointerType !== "touch" || !activeTouchGesture) return;
        if (activeTouchGesture.pointerId !== event.pointerId) return;
        if (activeTouchGesture.movedVertically) {
          suppressTouchTypingUntil = Date.now() + MOBILE_SCROLL_TO_TYPE_SUPPRESSION_MS;
          window.requestAnimationFrame(() => {
            blurEditorTouchTarget();
          });
        }
        activeTouchGesture = null;
      };

      editorDomNode.addEventListener("pointerup", finishTouchGesture, true);
      editorDomNode.addEventListener("pointercancel", finishTouchGesture, true);

      editorDomNode.addEventListener("click", (event) => {
        if (!shouldGuardMobileTouchTyping() || !isTouchTypingSuppressed()) return;
        event.preventDefault();
        event.stopPropagation();
        event.stopImmediatePropagation();
      }, true);

      editorDomNode.addEventListener("focusin", (event) => {
        if (!shouldGuardMobileTouchTyping() || !isTouchTypingSuppressed()) return;
        const target = event.target;
        if (!(target instanceof HTMLElement)) return;
        window.requestAnimationFrame(() => {
          if (editorDomNode.contains(target)) {
            target.blur();
          }
        });
      }, true);
    }

    window.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        deps.progressive.clearAllProgressive();
      }
    }, true);

    state.editor.addCommand(monaco.KeyCode.F12, () => runGoToDefinition("editor-keyboard"));
    state.editor.addCommand(monaco.KeyCode.F2, () => runGoToDefinition("editor-keyboard"));
    state.editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, () => runGoToDefinition("editor-keyboard"));
    state.editor.addCommand(monaco.KeyMod.Alt | monaco.KeyCode.LeftArrow, () => { void deps.editorDocument.navigateHistory("back"); });
    state.editor.addCommand(monaco.KeyMod.Alt | monaco.KeyCode.RightArrow, () => { void deps.editorDocument.navigateHistory("forward"); });
    state.editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyZ, () => runUndo());
    state.editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyMod.Shift | monaco.KeyCode.KeyZ, () => runRedo());
    state.editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyY, () => runRedo());
    state.editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Space, () => { state.editor.trigger("keyboard", "editor.action.triggerSuggest", {}); });
    state.editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyS, () => { void runSave(); });
    state.editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyMod.Shift | monaco.KeyCode.KeyS, () => runExport());
    state.editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyF, () => runFind());
    state.editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyH, () => runReplace());
    state.editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyG, () => runGoToLine());
    state.editor.addCommand(monaco.KeyCode.F1, () => runQuickCommand());
    state.editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyMod.Shift | monaco.KeyCode.KeyP, () => runQuickCommand());
    state.editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyP, () => runFocusFilesSearch());
    state.editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyW, () => runCloseCurrentTab());
    state.editor.addCommand(monaco.KeyMod.Shift | monaco.KeyCode.F12, () => runFindReferences());
    state.editor.addCommand(monaco.KeyMod.Alt | monaco.KeyCode.F12, () => runPeekDefinition());
    state.editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyMod.Shift | monaco.KeyCode.KeyK, () => runDeleteLine());
    const plusKeyCode = typeof monaco.KeyCode.Equal === "number" ? monaco.KeyCode.Equal : (typeof monaco.KeyCode.US_EQUAL === "number" ? monaco.KeyCode.US_EQUAL : null);
    const minusKeyCode = typeof monaco.KeyCode.Minus === "number" ? monaco.KeyCode.Minus : (typeof monaco.KeyCode.US_MINUS === "number" ? monaco.KeyCode.US_MINUS : null);
    const zeroKeyCode = typeof monaco.KeyCode.Digit0 === "number" ? monaco.KeyCode.Digit0 : monaco.KeyCode.KEY_0;
    if (typeof plusKeyCode === "number") state.editor.addCommand(monaco.KeyMod.CtrlCmd | plusKeyCode, () => runZoomIn());
    if (typeof minusKeyCode === "number") state.editor.addCommand(monaco.KeyMod.CtrlCmd | minusKeyCode, () => runZoomOut());
    if (typeof zeroKeyCode === "number") state.editor.addCommand(monaco.KeyMod.CtrlCmd | zeroKeyCode, () => runZoomReset());
    state.editor.addCommand(monaco.KeyMod.Alt | monaco.KeyCode.UpArrow, () => runMoveLineUp());
    state.editor.addCommand(monaco.KeyMod.Alt | monaco.KeyCode.DownArrow, () => runMoveLineDown());
    state.editor.addCommand(monaco.KeyMod.Alt | monaco.KeyMod.Shift | monaco.KeyCode.UpArrow, () => runCopyLineUp());
    state.editor.addCommand(monaco.KeyMod.Alt | monaco.KeyMod.Shift | monaco.KeyCode.DownArrow, () => runCopyLineDown());
    const slashKeyCode = typeof monaco.KeyCode.US_SLASH === "number" ? monaco.KeyCode.US_SLASH : monaco.KeyCode.Slash;
    if (typeof slashKeyCode === "number") state.editor.addCommand(monaco.KeyMod.CtrlCmd | slashKeyCode, () => runToggleComment());

    state.editor.onMouseDown((event: any) => {
      const browserEvent = event.event?.browserEvent as MouseEvent | undefined;
      const position = event.target?.position;
      const targetType = event.target?.type;
      const isCodeTarget = targetType === monaco.editor.MouseTargetType.CONTENT_TEXT || targetType === monaco.editor.MouseTargetType.CONTENT_EMPTY;
      if (browserEvent?.button === 2 && isCodeTarget) {
        syncCursorToPosition(position);
        return;
      }
      if (targetType !== monaco.editor.MouseTargetType.CONTENT_TEXT) return;
      const hasModifier = !!browserEvent && (browserEvent.ctrlKey || browserEvent.metaKey);
      if (!hasModifier || !position) return;
      browserEvent.preventDefault();
      browserEvent.stopPropagation();
      state.editor.setPosition(position);
      runGoToDefinition("editor-mouse-modifier");
    });

    state.editor.onContextMenu((event: any) => {
      syncCursorToPosition(event.target?.position);
    });

    window.addEventListener("keydown", (event) => {
      const inViewerContext = state.editor.hasTextFocus() || state.root.contains(document.activeElement);
      if (!inViewerContext) return;
      const isGoDef = !event.ctrlKey && !event.metaKey && !event.altKey && !event.shiftKey && (event.key === "F12" || event.key === "F2");
      const isHistoryBack = event.altKey && !event.shiftKey && !event.ctrlKey && !event.metaKey && event.key === "ArrowLeft";
      const isHistoryForward = event.altKey && !event.shiftKey && !event.ctrlKey && !event.metaKey && event.key === "ArrowRight";
      const lower = event.key.toLowerCase();
      const isSave = (event.ctrlKey || event.metaKey) && !event.altKey && !event.shiftKey && lower === "s";
      const isExport = (event.ctrlKey || event.metaKey) && !event.altKey && event.shiftKey && lower === "s";
      const isFind = (event.ctrlKey || event.metaKey) && !event.altKey && !event.shiftKey && lower === "f";
      const isReplace = (event.ctrlKey || event.metaKey) && !event.altKey && !event.shiftKey && lower === "h";
      const isGoLine = (event.ctrlKey || event.metaKey) && !event.altKey && !event.shiftKey && lower === "g";
      const isQuickCommand = (event.ctrlKey || event.metaKey) && !event.altKey && event.shiftKey && lower === "p";
      const isFocusFiles = (event.ctrlKey || event.metaKey) && !event.altKey && !event.shiftKey && lower === "p";
      const isCloseTab = (event.ctrlKey || event.metaKey) && !event.altKey && !event.shiftKey && lower === "w";
      const isZoomReset = (event.ctrlKey || event.metaKey) && !event.altKey && !event.shiftKey && lower === "0";
      const isZoomIn = (event.ctrlKey || event.metaKey) && !event.altKey && ((event.shiftKey && lower === "=") || lower === "+" || lower === "add");
      const isZoomOut = (event.ctrlKey || event.metaKey) && !event.altKey && !event.shiftKey && (lower === "-" || lower === "_" || lower === "subtract");
      if (!isGoDef && !isHistoryBack && !isHistoryForward && !isSave && !isExport && !isFind && !isReplace && !isGoLine && !isQuickCommand && !isFocusFiles && !isCloseTab && !isZoomIn && !isZoomOut && !isZoomReset) return;
      event.preventDefault();
      event.stopPropagation();
      event.stopImmediatePropagation();
      deps.progressive.clearAllProgressive();
      deps.highlight.setPopoverOpen(false);
      if (isGoDef) runGoToDefinition("editor-keyboard");
      else if (isHistoryBack) void deps.editorDocument.navigateHistory("back");
      else if (isHistoryForward) void deps.editorDocument.navigateHistory("forward");
      else if (isSave) void runSave();
      else if (isExport) runExport();
      else if (isFind) runFind();
      else if (isReplace) runReplace();
      else if (isGoLine) runGoToLine();
      else if (isQuickCommand) runQuickCommand();
      else if (isFocusFiles) runFocusFilesSearch();
      else if (isCloseTab) runCloseCurrentTab();
      else if (isZoomIn) runZoomIn();
      else if (isZoomOut) runZoomOut();
      else if (isZoomReset) runZoomReset();
    }, true);

    state.layout.navBackEl.addEventListener("click", () => {
      deps.progressive.clearAllProgressive();
      deps.highlight.setPopoverOpen(false);
      void deps.editorDocument.navigateHistory("back");
    });
    state.layout.navForwardEl.addEventListener("click", () => {
      deps.progressive.clearAllProgressive();
      deps.highlight.setPopoverOpen(false);
      void deps.editorDocument.navigateHistory("forward");
    });
    deps.editorDocument.updateNavigationButtons();
  }

  function registerEditorMetricsSync(): void {
    const remeasure = () => {
      try {
        state.monaco.editor.remeasureFonts?.();
      } catch {
        // Ignore platform-specific font API failures.
      }
      state.editor.layout();
    };
    window.requestAnimationFrame(remeasure);
    const fontSet = (document as any).fonts;
    if (!fontSet) return;
    if (typeof fontSet.ready?.then === "function") {
      fontSet.ready.then(() => {
        window.requestAnimationFrame(remeasure);
      }).catch(() => {});
    }
    if (typeof fontSet.addEventListener === "function") {
      const onFontEvent = () => {
        window.requestAnimationFrame(remeasure);
      };
      fontSet.addEventListener("loadingdone", onFontEvent);
      fontSet.addEventListener("loadingerror", onFontEvent);
    }
  }

  function registerEditorZoomControls(): void {
    const zoomStep = EDITOR_ZOOM_STEP_PERCENT;
    state.layout.zoomOutEl.addEventListener("click", () => {
      deps.setEditorZoomPercent(state.codeZoomPercent - zoomStep, { persist: true });
    });
    state.layout.zoomInEl.addEventListener("click", () => {
      deps.setEditorZoomPercent(state.codeZoomPercent + zoomStep, { persist: true });
    });
    state.layout.zoomResetEl.addEventListener("click", () => {
      deps.setEditorZoomPercent(DEFAULT_EDITOR_ZOOM_PERCENT, { persist: true });
    });
    const editorDomNode = state.editor.getDomNode?.() as HTMLElement | null;
    const wheelTarget = editorDomNode || state.layout.editorEl;
    if (wheelTarget) {
      wheelTarget.addEventListener("wheel", (event) => {
        if (!(event.ctrlKey || event.metaKey)) return;
        if (event.deltaY === 0) return;
        event.preventDefault();
        const direction = event.deltaY < 0 ? 1 : -1;
        deps.setEditorZoomPercent(state.codeZoomPercent + direction * zoomStep, { persist: true });
      }, { passive: false });
    }
    deps.syncEditorZoomUi();
  }

  return {
    registerEditorCommands,
    registerEditorMetricsSync,
    registerEditorZoomControls,
  };
}
