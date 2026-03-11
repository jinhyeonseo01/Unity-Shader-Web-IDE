import type {
  ViewerV2Location,
  ViewerV2OutlineItem,
  ViewerV2SemanticTokens,
} from "../types";
import type { LSRequestMap } from "../ls/protocol";
import {
  DEFAULT_EDITOR_ZOOM_PERCENT,
  DEFINITION_NAV_COMMAND_IDS,
  DEFINITION_NAV_DEBUG_STORAGE_KEY,
  EDITOR_ZOOM_STEP_PERCENT,
  SEMANTIC_TOKEN_LEGEND,
} from "./constants";
import type {
  DefinitionNavigationSource,
  MonacoCommandService,
  MonacoLike,
  RuntimeState,
} from "./runtime-state";
import type { EditorDocumentController } from "./editor-document-controller";
import type { ModelLifecycleController } from "./model-lifecycle-controller";
import type { MonacoCancellationTokenLike } from "./highlight-preprocess-controller";
import { traceRuntime } from "../runtime-trace";
import { getModelFileId, getTrackedModelVersion, resolveModelFileIdFromUri } from "./model-registry";

type TextFn = (
  state: RuntimeState,
  key: string,
  params?: Record<string, string | number>,
) => string;

type InteractiveRequestSnapshot = {
  fileId: string;
  requestKey: string;
  requestGeneration: number;
  requestEpoch: number;
  requestVersion: number;
  requestUri: string;
};

type InteractiveLsMethod =
  | "getCompletions"
  | "getHover"
  | "getDefinitions"
  | "getReferences"
  | "getSignatureHelp"
  | "getSemanticTokens";

export type MonacoRegistrationControllerDeps = {
  text: TextFn;
  setStatus: (state: RuntimeState, text: string) => void;
  editorDocument: Pick<
    EditorDocumentController,
    "flushPendingDocumentUpdate" | "navigateHistory" | "navigateToEntry" | "updateNavigationButtons"
  >;
  modelLifecycle: Pick<ModelLifecycleController, "captureLiveModelSnapshot" | "ensureModel">;
  highlight: {
    ensureNavigationReady: (
      fileId: string,
      cancelToken: MonacoCancellationTokenLike | null | undefined,
    ) => Promise<boolean>;
    setPopoverOpen: (open: boolean) => void;
  };
  workbench: {
    isEditorEditableContext: () => boolean;
    focusFilesSearch: () => void;
    closeFileTab: (fileId: string) => Promise<void>;
  };
  isLsRequestCancelledError: (error: unknown) => boolean;
  scheduleActiveFileStatusRefresh: (delayMs: number) => void;
  setEditorZoomPercent: (nextPercent: number, options: { persist: boolean }) => void;
  syncEditorZoomUi: () => void;
};

export type MonacoRegistrationController = {
  registerProviders: () => Promise<void>;
  registerEditorCommands: () => void;
  registerEditorMetricsSync: () => void;
  registerEditorZoomControls: () => void;
};

let definitionNavigationDebugEnabledCache: boolean | null = null;

function toMonacoRange(
  monaco: MonacoLike,
  range: { start: { line: number; col: number }; end: { line: number; col: number } },
) {
  return new monaco.Range(range.start.line, range.start.col, range.end.line, range.end.col);
}

function toWorkerPosition(position: { lineNumber: number; column: number }) {
  return { line: position.lineNumber, col: position.column };
}

function isCancellationRequested(token: MonacoCancellationTokenLike | null | undefined): boolean {
  return token?.isCancellationRequested === true;
}

function captureInteractiveRequestSnapshot(
  state: RuntimeState,
  model: any,
  fileId: string,
  requestKey: string,
  requestGeneration: number,
): InteractiveRequestSnapshot {
  return {
    fileId,
    requestKey,
    requestGeneration,
    requestEpoch: state.projectConfigEpoch,
    requestVersion: getTrackedModelVersion(state, fileId),
    requestUri: String(model?.uri || ""),
  };
}

function isInteractiveRequestStale(
  state: RuntimeState,
  snapshot: InteractiveRequestSnapshot,
): boolean {
  const currentVersion = getTrackedModelVersion(state, snapshot.fileId);
  const currentFileIdByUri = resolveModelFileIdFromUri(state, snapshot.requestUri) || snapshot.fileId;
  return state.projectConfigInFlight
    || snapshot.requestEpoch !== state.projectConfigEpoch
    || snapshot.requestVersion !== currentVersion
    || currentFileIdByUri !== snapshot.fileId
    || state.lsClient.getLatestGeneration(snapshot.requestKey) !== snapshot.requestGeneration;
}

function isDefinitionNavigationDebugEnabled(): boolean {
  if (definitionNavigationDebugEnabledCache !== null) {
    return definitionNavigationDebugEnabledCache;
  }
  try {
    const raw = window.localStorage.getItem(DEFINITION_NAV_DEBUG_STORAGE_KEY);
    definitionNavigationDebugEnabledCache = raw === "1" || raw === "true";
    return definitionNavigationDebugEnabledCache;
  } catch {
    definitionNavigationDebugEnabledCache = false;
    return false;
  }
}

function traceDefinitionNavigation(
  source: DefinitionNavigationSource,
  event: string,
  detail?: Record<string, unknown>,
): void {
  if (!isDefinitionNavigationDebugEnabled()) return;
  console.debug("[shader-viewer-v2][definition-nav]", {
    source,
    event,
    ...(detail || {}),
  });
}

export function createMonacoRegistrationController(
  state: RuntimeState,
  deps: MonacoRegistrationControllerDeps,
): MonacoRegistrationController {
  async function requestInteractiveLs<M extends InteractiveLsMethod>(
    model: any,
    requestKey: string,
    method: M,
    payload: LSRequestMap[M]["payload"],
    token: MonacoCancellationTokenLike | null | undefined,
  ): Promise<LSRequestMap[M]["result"] | null> {
    traceRuntime("monaco", "interactive-request-start", {
      method,
      fileId: payload.fileId,
      requestKey,
    });
    if (isCancellationRequested(token)) return null;
    try {
      const payloadWithSnapshot = {
        ...payload,
        documentSnapshot: await deps.modelLifecycle.captureLiveModelSnapshot(payload.fileId),
      } as LSRequestMap[M]["payload"];
      const promise = state.lsClient.request(method, payloadWithSnapshot, {
        cancelToken: token,
        requestKey,
        dropStale: true,
      });
      const snapshot = captureInteractiveRequestSnapshot(
        state,
        model,
        payloadWithSnapshot.fileId,
        requestKey,
        state.lsClient.getLatestGeneration(requestKey),
      );
      const result = await promise;
      if (isInteractiveRequestStale(state, snapshot)) {
        traceRuntime("monaco", "interactive-request-drop-stale", {
          method,
          fileId: payloadWithSnapshot.fileId,
          requestKey,
        });
        return null;
      }
      traceRuntime("monaco", "interactive-request-complete", {
        method,
        fileId: payloadWithSnapshot.fileId,
        requestKey,
      });
      return result;
    } catch (error) {
      if (deps.isLsRequestCancelledError(error) || isCancellationRequested(token)) {
        traceRuntime("monaco", "interactive-request-cancelled", {
          method,
          fileId: payload.fileId,
          requestKey,
        });
        return null;
      }
      throw error;
    }
  }

  async function resolveDefinitionLocationsAtPosition(
    model: any,
    fileId: string,
    position: { lineNumber: number; column: number },
    options?: {
      source?: DefinitionNavigationSource;
      cancelToken?: MonacoCancellationTokenLike | null;
      requestKey?: string;
    },
  ): Promise<ViewerV2Location[]> {
    const source = options?.source || "provider-definition";
    const cancelToken = options?.cancelToken || null;
    const requestKey = options?.requestKey || `definition:${fileId}`;
    if (!await deps.highlight.ensureNavigationReady(fileId, cancelToken)) {
      traceRuntime("monaco", "definition-navigation-not-ready", {
        source,
        fileId,
        requestKey,
      });
      return [];
    }
    const locations = await requestInteractiveLs(model, requestKey, "getDefinitions", {
      fileId,
      position: toWorkerPosition(position),
    }, cancelToken);
    if (!locations) {
      return [];
    }
    traceDefinitionNavigation(source, "resolve", {
      fileId,
      line: position.lineNumber,
      col: position.column,
      count: locations.length,
    });
    traceRuntime("monaco", "definition-resolved", {
      source,
      fileId,
      line: position.lineNumber,
      col: position.column,
      count: locations.length,
    });
    return locations;
  }

  async function maybeNavigateToLocation(
    locations: ViewerV2Location[],
    options?: { trackHistory?: boolean },
  ): Promise<void> {
    if (locations.length === 0) {
      traceRuntime("monaco", "definition-no-target");
      return;
    }
    const first = [...locations].sort((a, b) => (b.score || 0) - (a.score || 0))[0];
    traceRuntime("monaco", "definition-navigate", {
      targetFileId: first.fileId,
      line: first.range.start.line,
      col: first.range.start.col,
      score: first.score || 0,
      trackHistory: options?.trackHistory === true,
    });
    await deps.editorDocument.navigateToEntry(
      {
        fileId: first.fileId,
        line: Math.max(1, Math.floor(Number(first.range.start.line || 1))),
        col: Math.max(1, Math.floor(Number(first.range.start.col || 1))),
      },
      { trackHistory: options?.trackHistory === true, clearForward: true },
    );
  }

  async function runGoToDefinitionFromEditor(source: DefinitionNavigationSource): Promise<void> {
    traceRuntime("monaco", "go-to-definition-start", {
      source,
    });
    const model = state.editor.getModel();
    const position = state.editor.getPosition();
    if (!model || !position) {
      traceDefinitionNavigation(source, "skip-no-model-or-position");
      return;
    }
    let fileId = "";
    try {
      fileId = getModelFileId(state, model);
    } catch (error) {
      traceDefinitionNavigation(source, "skip-unmapped-model", {
        modelUri: String(model?.uri || ""),
        error: error instanceof Error ? error.message : String(error),
      });
      return;
    }
    try {
      const locations = await resolveDefinitionLocationsAtPosition(model, fileId, position, {
        source,
      });
      await maybeNavigateToLocation(locations, { trackHistory: true });
    } catch (error) {
      console.warn("[shader-viewer-v2] go-to-definition failed", { source, fileId, error });
    }
  }

  async function registerProviders(): Promise<void> {
    traceRuntime("monaco", "register-providers-start");
    const monaco = state.monaco;
    const tokenTypeIndex = new Map<string, number>(
      SEMANTIC_TOKEN_LEGEND.tokenTypes.map((item, index) => [item, index]),
    );
    const tokenModifierIndex = new Map<string, number>(
      SEMANTIC_TOKEN_LEGEND.tokenModifiers.map((item, index) => [item, index]),
    );
    const tryGetModelFileId = (model: any, providerId: string): string | null => {
      try {
        return getModelFileId(state, model);
      } catch {
        if (isDefinitionNavigationDebugEnabled()) {
          console.debug("[shader-viewer-v2] provider skipped for unmapped model", {
            providerId,
            modelUri: String(model?.uri || ""),
          });
        }
        return null;
      }
    };

    const resolveMonacoLocations = async (locations: ViewerV2Location[]) => {
      const resolved: Array<{ uri: any; range: any }> = [];
      for (const item of locations) {
        try {
          // eslint-disable-next-line no-await-in-loop
          const targetModel = await deps.modelLifecycle.ensureModel(item.fileId);
          resolved.push({
            uri: targetModel.uri,
            range: toMonacoRange(monaco, item.range),
          });
        } catch (error) {
          console.warn("[shader-viewer-v2] skipped unresolved navigation target", { fileId: item.fileId, error });
        }
      }
      return resolved;
    };

    const encodeSemanticTokens = (payload: ViewerV2SemanticTokens): Uint32Array => {
      const sorted = [...payload.tokens].sort((a, b) => {
        if (a.line !== b.line) return a.line - b.line;
        if (a.startCol !== b.startCol) return a.startCol - b.startCol;
        return a.length - b.length;
      });
      const data: number[] = [];
      let lastLine = 1;
      let lastStart = 1;
      for (const token of sorted) {
        const line = Math.max(1, Math.floor(token.line));
        const startCol = Math.max(1, Math.floor(token.startCol));
        const length = Math.max(1, Math.floor(token.length));
        const type = tokenTypeIndex.get(token.tokenType) ?? tokenTypeIndex.get("variable") ?? 0;
        let modifierMask = 0;
        for (const modifier of token.tokenModifiers || []) {
          const bit = tokenModifierIndex.get(modifier);
          if (bit === undefined) continue;
          modifierMask |= (1 << bit);
        }

        const deltaLine = line - lastLine;
        const deltaStart = deltaLine === 0 ? startCol - lastStart : startCol - 1;
        data.push(deltaLine, Math.max(0, deltaStart), length, type, modifierMask);
        lastLine = line;
        lastStart = startCol;
      }
      return Uint32Array.from(data);
    };

    const languageIds = ["hlsl", "shaderlab"];
    for (const languageId of languageIds) {
      monaco.languages.registerDefinitionProvider(languageId, {
        provideDefinition: async (model: any, position: any, token: MonacoCancellationTokenLike) => {
          const fileId = tryGetModelFileId(model, "definition");
          if (!fileId) return [];
          const locations = await resolveDefinitionLocationsAtPosition(model, fileId, position, {
            source: "provider-definition",
            cancelToken: token,
            requestKey: `definition:${fileId}`,
          });
          return resolveMonacoLocations(locations);
        },
      });

      monaco.languages.registerReferenceProvider(languageId, {
        provideReferences: async (model: any, position: any, _context: any, token: MonacoCancellationTokenLike) => {
          const fileId = tryGetModelFileId(model, "references");
          if (!fileId) return [];
          const requestKey = `references:${fileId}`;
          if (!await deps.highlight.ensureNavigationReady(fileId, token)) return [];
          const locations = await requestInteractiveLs(model, requestKey, "getReferences", {
            fileId,
            position: toWorkerPosition(position),
          }, token);
          if (!locations) return [];
          return resolveMonacoLocations(locations);
        },
      });

      monaco.languages.registerHoverProvider(languageId, {
        provideHover: async (model: any, position: any, token: MonacoCancellationTokenLike) => {
          const fileId = tryGetModelFileId(model, "hover");
          if (!fileId) return null;
          const hover = await requestInteractiveLs(model, `hover:${fileId}`, "getHover", {
            fileId,
            position: toWorkerPosition(position),
          }, token);
          if (!hover) return null;
          return {
            range: toMonacoRange(monaco, hover.range),
            contents: hover.markdown.map((value) => ({ value })),
          };
        },
      });

      monaco.languages.registerCompletionItemProvider(languageId, {
        triggerCharacters: [".", ":", "[", "#", "_"],
        provideCompletionItems: async (model: any, position: any, _context: any, token: MonacoCancellationTokenLike) => {
          const fileId = tryGetModelFileId(model, "completion");
          if (!fileId) return { suggestions: [] };
          const items = await requestInteractiveLs(model, `completion:${fileId}`, "getCompletions", {
            fileId,
            position: toWorkerPosition(position),
          }, token);
          if (!items) return { suggestions: [] };
          const suggestions = items.map((item) => ({
            label: item.label,
            kind:
              item.kind === "function"
                ? monaco.languages.CompletionItemKind.Function
                : item.kind === "type"
                  ? monaco.languages.CompletionItemKind.Struct
                  : item.kind === "field"
                    ? monaco.languages.CompletionItemKind.Field
                    : item.kind === "property"
                      ? monaco.languages.CompletionItemKind.Property
                      : item.kind === "module"
                        ? monaco.languages.CompletionItemKind.Module
                        : item.kind === "snippet"
                          ? monaco.languages.CompletionItemKind.Snippet
                          : item.kind === "variable"
                            ? monaco.languages.CompletionItemKind.Variable
                            : monaco.languages.CompletionItemKind.Keyword,
            insertText: item.insertText || item.label,
            detail: item.detail,
            documentation: item.documentation,
            sortText: item.sortText,
          }));
          return { suggestions };
        },
      });

      monaco.languages.registerSignatureHelpProvider(languageId, {
        signatureHelpTriggerCharacters: ["(", ","],
        signatureHelpRetriggerCharacters: [","],
        provideSignatureHelp: async (
          model: any,
          position: any,
          token: MonacoCancellationTokenLike,
        ) => {
          const fileId = tryGetModelFileId(model, "signature-help");
          if (!fileId) return { value: null, dispose: () => {} };
          const help = await requestInteractiveLs(model, `signature-help:${fileId}`, "getSignatureHelp", {
            fileId,
            position: toWorkerPosition(position),
          }, token);
          if (!help) return { value: null, dispose: () => {} };
          return {
            value: {
              signatures: help.signatures,
              activeSignature: help.activeSignature,
              activeParameter: help.activeParameter,
            },
            dispose: () => {},
          };
        },
      });

      monaco.languages.registerDocumentSymbolProvider(languageId, {
        provideDocumentSymbols: async (model: any) => {
          const fileId = tryGetModelFileId(model, "document-symbols");
          if (!fileId) return [];
          const symbols = await state.lsClient.request("getDocumentSymbols", { fileId });
          return symbols.map((item: ViewerV2OutlineItem) => ({
            name: item.name,
            detail: item.kind,
            kind:
              item.kind === "function"
                ? monaco.languages.SymbolKind.Function
                : item.kind === "struct"
                  ? monaco.languages.SymbolKind.Struct
                  : item.kind === "field"
                    ? monaco.languages.SymbolKind.Field
                    : item.kind === "parameter"
                      ? monaco.languages.SymbolKind.Variable
                      : item.kind === "variable"
                        ? monaco.languages.SymbolKind.Variable
                        : item.kind === "macro" || item.kind === "pragma"
                          ? monaco.languages.SymbolKind.Constant
                          : monaco.languages.SymbolKind.Namespace,
            range: toMonacoRange(monaco, item.range),
            selectionRange: toMonacoRange(monaco, item.range),
            children: [],
          }));
        },
      });

      monaco.languages.registerDocumentSemanticTokensProvider(languageId, {
        getLegend: () => ({
          tokenTypes: [...SEMANTIC_TOKEN_LEGEND.tokenTypes],
          tokenModifiers: [...SEMANTIC_TOKEN_LEGEND.tokenModifiers],
        }),
        provideDocumentSemanticTokens: async (
          model: any,
          _lastResultId: any,
          token: MonacoCancellationTokenLike,
        ) => {
          const fileId = tryGetModelFileId(model, "semantic-tokens");
          if (!fileId) {
            return { data: new Uint32Array() };
          }
          try {
            const semantic = await requestInteractiveLs(model, `semantic-tokens:${fileId}`, "getSemanticTokens", { fileId }, token);
            if (!semantic) {
              return {
                data: state.semanticTokenCacheByFileId.get(fileId) || new Uint32Array(),
              };
            }
            const encoded = encodeSemanticTokens(semantic);
            state.semanticTokenCacheByFileId.set(fileId, encoded);
            return {
              data: encoded,
            };
          } catch (error) {
            if (deps.isLsRequestCancelledError(error) || isCancellationRequested(token)) {
              return {
                data: state.semanticTokenCacheByFileId.get(fileId) || new Uint32Array(),
              };
            }
            console.warn("[shader-viewer-v2] semantic token request failed", { fileId, error });
            return {
              data: state.semanticTokenCacheByFileId.get(fileId) || new Uint32Array(),
            };
          }
        },
        releaseDocumentSemanticTokens: () => {},
      });
    }
    traceRuntime("monaco", "register-providers-complete", {
      languageCount: languageIds.length,
    });
  }

  function registerEditorCommands(): void {
    traceRuntime("monaco", "register-editor-commands");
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
      void runGoToDefinitionFromEditor(source);
    };
    const runSave = async () => {
      const model = state.editor.getModel();
      if (!model) return;
      const fileId = getModelFileId(state, model);
      await deps.editorDocument.flushPendingDocumentUpdate(fileId);
      deps.setStatus(state, deps.text(state, "status.session.saved", { fileId }));
      deps.scheduleActiveFileStatusRefresh(1300);
    };
    const runExport = () => {
      state.layout.exportButtonEl.click();
    };
    const runFind = () => {
      runEditorAction("actions.find");
    };
    const runReplace = () => {
      if (!deps.workbench.isEditorEditableContext()) return;
      runEditorAction("editor.action.startFindReplaceAction");
    };
    const runGoToLine = () => {
      runEditorAction("editor.action.gotoLine");
    };
    const runQuickCommand = () => {
      runEditorAction("editor.action.quickCommand");
    };
    const runPeekDefinition = () => {
      runEditorAction("editor.action.peekDefinition");
    };
    const runFindReferences = () => {
      runEditorAction("editor.action.referenceSearch.trigger");
    };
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
    const runZoomIn = () => {
      deps.setEditorZoomPercent(state.codeZoomPercent + EDITOR_ZOOM_STEP_PERCENT, { persist: true });
    };
    const runZoomOut = () => {
      deps.setEditorZoomPercent(state.codeZoomPercent - EDITOR_ZOOM_STEP_PERCENT, { persist: true });
    };
    const runZoomReset = () => {
      deps.setEditorZoomPercent(DEFAULT_EDITOR_ZOOM_PERCENT, { persist: true });
    };
    const runFocusFilesSearch = () => {
      deps.workbench.focusFilesSearch();
    };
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
        console.warn("[shader-viewer-v2] definition command bridge unavailable");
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

    state.editor.addCommand(monaco.KeyCode.F12, () => {
      runGoToDefinition("editor-keyboard");
    });
    state.editor.addCommand(monaco.KeyCode.F2, () => {
      runGoToDefinition("editor-keyboard");
    });
    state.editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, () => {
      runGoToDefinition("editor-keyboard");
    });
    state.editor.addCommand(monaco.KeyMod.Alt | monaco.KeyCode.LeftArrow, () => {
      void deps.editorDocument.navigateHistory("back");
    });
    state.editor.addCommand(monaco.KeyMod.Alt | monaco.KeyCode.RightArrow, () => {
      void deps.editorDocument.navigateHistory("forward");
    });
    state.editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyZ, () => {
      runUndo();
    });
    state.editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyMod.Shift | monaco.KeyCode.KeyZ, () => {
      runRedo();
    });
    state.editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyY, () => {
      runRedo();
    });
    state.editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Space, () => {
      state.editor.trigger("keyboard", "editor.action.triggerSuggest", {});
    });
    state.editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyS, () => {
      void runSave();
    });
    state.editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyMod.Shift | monaco.KeyCode.KeyS, () => {
      runExport();
    });
    state.editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyF, () => {
      runFind();
    });
    state.editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyH, () => {
      runReplace();
    });
    state.editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyG, () => {
      runGoToLine();
    });
    state.editor.addCommand(monaco.KeyCode.F1, () => {
      runQuickCommand();
    });
    state.editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyMod.Shift | monaco.KeyCode.KeyP, () => {
      runQuickCommand();
    });
    state.editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyP, () => {
      runFocusFilesSearch();
    });
    state.editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyW, () => {
      runCloseCurrentTab();
    });
    state.editor.addCommand(monaco.KeyMod.Shift | monaco.KeyCode.F12, () => {
      runFindReferences();
    });
    state.editor.addCommand(monaco.KeyMod.Alt | monaco.KeyCode.F12, () => {
      runPeekDefinition();
    });
    state.editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyMod.Shift | monaco.KeyCode.KeyK, () => {
      runDeleteLine();
    });
    const plusKeyCode = typeof monaco.KeyCode.Equal === "number"
      ? monaco.KeyCode.Equal
      : (typeof monaco.KeyCode.US_EQUAL === "number" ? monaco.KeyCode.US_EQUAL : null);
    const minusKeyCode = typeof monaco.KeyCode.Minus === "number"
      ? monaco.KeyCode.Minus
      : (typeof monaco.KeyCode.US_MINUS === "number" ? monaco.KeyCode.US_MINUS : null);
    const zeroKeyCode = typeof monaco.KeyCode.Digit0 === "number" ? monaco.KeyCode.Digit0 : monaco.KeyCode.KEY_0;
    if (typeof plusKeyCode === "number") {
      state.editor.addCommand(monaco.KeyMod.CtrlCmd | plusKeyCode, () => {
        runZoomIn();
      });
    }
    if (typeof minusKeyCode === "number") {
      state.editor.addCommand(monaco.KeyMod.CtrlCmd | minusKeyCode, () => {
        runZoomOut();
      });
    }
    if (typeof zeroKeyCode === "number") {
      state.editor.addCommand(monaco.KeyMod.CtrlCmd | zeroKeyCode, () => {
        runZoomReset();
      });
    }
    state.editor.addCommand(monaco.KeyMod.Alt | monaco.KeyCode.UpArrow, () => {
      runMoveLineUp();
    });
    state.editor.addCommand(monaco.KeyMod.Alt | monaco.KeyCode.DownArrow, () => {
      runMoveLineDown();
    });
    state.editor.addCommand(monaco.KeyMod.Alt | monaco.KeyMod.Shift | monaco.KeyCode.UpArrow, () => {
      runCopyLineUp();
    });
    state.editor.addCommand(monaco.KeyMod.Alt | monaco.KeyMod.Shift | monaco.KeyCode.DownArrow, () => {
      runCopyLineDown();
    });
    const slashKeyCode = typeof monaco.KeyCode.US_SLASH === "number" ? monaco.KeyCode.US_SLASH : monaco.KeyCode.Slash;
    if (typeof slashKeyCode === "number") {
      state.editor.addCommand(monaco.KeyMod.CtrlCmd | slashKeyCode, () => {
        runToggleComment();
      });
    }

    state.editor.onMouseDown((event: any) => {
      const browserEvent = event.event?.browserEvent as MouseEvent | undefined;
      const position = event.target?.position;
      const targetType = event.target?.type;
      const isCodeTarget =
        targetType === monaco.editor.MouseTargetType.CONTENT_TEXT
        || targetType === monaco.editor.MouseTargetType.CONTENT_EMPTY;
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

    window.addEventListener(
      "keydown",
      (event) => {
        const inViewerContext = state.editor.hasTextFocus() || state.root.contains(document.activeElement);
        if (!inViewerContext) return;

        const isGoDef = !event.ctrlKey && !event.metaKey && !event.altKey && !event.shiftKey
          && (event.key === "F12" || event.key === "F2");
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
        const isZoomIn = (event.ctrlKey || event.metaKey)
          && !event.altKey
          && ((event.shiftKey && lower === "=") || lower === "+" || lower === "add");
        const isZoomOut = (event.ctrlKey || event.metaKey)
          && !event.altKey
          && !event.shiftKey
          && (lower === "-" || lower === "_" || lower === "subtract");
        if (
          !isGoDef
          && !isHistoryBack
          && !isHistoryForward
          && !isSave
          && !isExport
          && !isFind
          && !isReplace
          && !isGoLine
          && !isQuickCommand
          && !isFocusFiles
          && !isCloseTab
          && !isZoomIn
          && !isZoomOut
          && !isZoomReset
        ) return;

        event.preventDefault();
        event.stopPropagation();
        event.stopImmediatePropagation();
        deps.highlight.setPopoverOpen(false);
        if (isGoDef) {
          runGoToDefinition("editor-keyboard");
        } else if (isHistoryBack) {
          void deps.editorDocument.navigateHistory("back");
        } else if (isHistoryForward) {
          void deps.editorDocument.navigateHistory("forward");
        } else if (isSave) {
          void runSave();
        } else if (isExport) {
          runExport();
        } else if (isFind) {
          runFind();
        } else if (isReplace) {
          runReplace();
        } else if (isGoLine) {
          runGoToLine();
        } else if (isQuickCommand) {
          runQuickCommand();
        } else if (isFocusFiles) {
          runFocusFilesSearch();
        } else if (isCloseTab) {
          runCloseCurrentTab();
        } else if (isZoomIn) {
          runZoomIn();
        } else if (isZoomOut) {
          runZoomOut();
        } else if (isZoomReset) {
          runZoomReset();
        }
      },
      true,
    );

    state.layout.navBackEl.addEventListener("click", () => {
      deps.highlight.setPopoverOpen(false);
      void deps.editorDocument.navigateHistory("back");
    });
    state.layout.navForwardEl.addEventListener("click", () => {
      deps.highlight.setPopoverOpen(false);
      void deps.editorDocument.navigateHistory("forward");
    });
    deps.editorDocument.updateNavigationButtons();
  }

  function registerEditorMetricsSync(): void {
    traceRuntime("monaco", "register-editor-metrics-sync");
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
      fontSet.ready
        .then(() => {
          window.requestAnimationFrame(remeasure);
        })
        .catch(() => {
          // Ignore readiness errors and keep the current metrics.
        });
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
    traceRuntime("monaco", "register-editor-zoom-controls");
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
      wheelTarget.addEventListener(
        "wheel",
        (event) => {
          if (!(event.ctrlKey || event.metaKey)) return;
          if (event.deltaY === 0) return;
          event.preventDefault();
          const direction = event.deltaY < 0 ? 1 : -1;
          deps.setEditorZoomPercent(state.codeZoomPercent + direction * zoomStep, { persist: true });
        },
        { passive: false },
      );
    }

    deps.syncEditorZoomUi();
  }

  return {
    registerProviders,
    registerEditorCommands,
    registerEditorMetricsSync,
    registerEditorZoomControls,
  };
}
