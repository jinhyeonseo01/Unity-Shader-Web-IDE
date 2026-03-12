import { SEMANTIC_TOKEN_LEGEND } from "./constants";
import type { ViewerV2Location, ViewerV2OutlineItem, ViewerV2SemanticTokens } from "../types";
import type { MonacoLike, RuntimeState } from "./runtime-state";
import type { ModelLifecycleController } from "./model-lifecycle-controller";
import { getModelFileId } from "./model-registry";
import type { ProgressiveInteractionController } from "./progressive-interaction-controller";
import type {
  MonacoCancellationTokenLike,
  ProgressiveInteractiveAccuracyResult,
} from "./preprocess-analysis-types";
import { traceRuntime } from "../runtime-trace";

function toMonacoRange(
  monaco: MonacoLike,
  range: { start: { line: number; col: number }; end: { line: number; col: number } },
) {
  return new monaco.Range(range.start.line, range.start.col, range.end.line, range.end.col);
}

export function createMonacoProviderRegistry(
  state: RuntimeState,
  deps: {
    modelLifecycle: Pick<ModelLifecycleController, "ensureModel">;
    highlight: {
      beginProgressiveInteractiveAccuracy: (
        fileId: string,
        interactionKind: "hover" | "completion" | "signature",
        cancelToken: MonacoCancellationTokenLike | null | undefined,
      ) => Promise<ProgressiveInteractiveAccuracyResult>;
      ensureInteractiveAccuracyReady: (
        fileId: string,
        interactionKind: "completion",
        cancelToken: MonacoCancellationTokenLike | null | undefined,
      ) => Promise<any>;
    };
    workbench: {
      isEditorEditableContext: () => boolean;
    };
    requestExecutor: {
      toWorkerPosition: (position: { lineNumber: number; column: number }) => { line: number; col: number };
      traceInteractiveAccuracy: (
        method: "getCompletions" | "getHover" | "getDefinitions" | "getReferences" | "getSignatureHelp",
        stage: "decision" | "response" | "blocked",
        fileId: string,
        meta: any,
        detail?: Record<string, unknown>,
      ) => void;
      requestInteractiveLs: <M extends "getCompletions" | "getHover" | "getDefinitions" | "getReferences" | "getSignatureHelp" | "getSemanticTokens">(
        model: any,
        requestKey: string,
        method: M,
        payload: any,
        token: MonacoCancellationTokenLike | null | undefined,
      ) => Promise<any>;
    };
    strictNavigation: {
      resolveStrictNavigationAccuracy: (
        kind: "definition" | "references",
        model: any,
        fileId: string,
        position: { lineNumber: number; column: number },
        token: MonacoCancellationTokenLike | null | undefined,
        requestKey: string,
      ) => Promise<any>;
      resolveDefinitionLocationsAtPosition: (
        model: any,
        fileId: string,
        position: { lineNumber: number; column: number },
        options?: {
          source?: any;
          cancelToken?: MonacoCancellationTokenLike | null;
          requestKey?: string;
        },
      ) => Promise<ViewerV2Location[]>;
    };
    progressive: ProgressiveInteractionController;
    isLsRequestCancelledError: (error: unknown) => boolean;
  },
) {
  async function resolveMonacoLocations(locations: ViewerV2Location[]) {
    const resolved: Array<{ uri: any; range: any }> = [];
    for (const item of locations) {
      try {
        // eslint-disable-next-line no-await-in-loop
        const targetModel = await deps.modelLifecycle.ensureModel(item.fileId);
        resolved.push({
          uri: targetModel.uri,
          range: toMonacoRange(state.monaco, item.range),
        });
      } catch (error) {
        console.warn("[shader-viewer-v2] skipped unresolved navigation target", { fileId: item.fileId, error });
      }
    }
    return resolved;
  }

  function encodeSemanticTokens(payload: ViewerV2SemanticTokens): Uint32Array {
    const tokenTypeIndex = new Map<string, number>(
      SEMANTIC_TOKEN_LEGEND.tokenTypes.map((item, index) => [item, index]),
    );
    const tokenModifierIndex = new Map<string, number>(
      SEMANTIC_TOKEN_LEGEND.tokenModifiers.map((item, index) => [item, index]),
    );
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
  }

  function tryGetModelFileId(model: any, providerId: string): string | null {
    try {
      return getModelFileId(state, model);
    } catch {
      return null;
    }
  }

  async function registerProviders(): Promise<void> {
    traceRuntime("monaco", "register-providers-start");
    const languageIds = ["hlsl", "shaderlab"];
    for (const languageId of languageIds) {
      state.monaco.languages.registerDefinitionProvider(languageId, {
        provideDefinition: async (model: any, position: any, token: MonacoCancellationTokenLike) => {
          const fileId = tryGetModelFileId(model, "definition");
          if (!fileId) return [];
          const locations = await deps.strictNavigation.resolveDefinitionLocationsAtPosition(model, fileId, position, {
            source: "provider-definition",
            cancelToken: token,
            requestKey: `definition:${fileId}`,
          });
          return resolveMonacoLocations(locations);
        },
      });

      state.monaco.languages.registerReferenceProvider(languageId, {
        provideReferences: async (model: any, position: any, _context: any, token: MonacoCancellationTokenLike) => {
          const startedAt = performance.now();
          const fileId = tryGetModelFileId(model, "references");
          if (!fileId) return [];
          const requestKey = `references:${fileId}`;
          const accuracy = await deps.strictNavigation.resolveStrictNavigationAccuracy(
            "references",
            model,
            fileId,
            position,
            token,
            requestKey,
          );
          if (!accuracy.proceed) {
            deps.requestExecutor.traceInteractiveAccuracy("getReferences", "blocked", fileId, accuracy.meta, {
              requestKey,
            });
            return [];
          }
          deps.requestExecutor.traceInteractiveAccuracy("getReferences", "decision", fileId, accuracy.meta, {
            requestKey,
          });
          const response = await deps.requestExecutor.requestInteractiveLs(model, requestKey, "getReferences", {
            fileId,
            position: deps.requestExecutor.toWorkerPosition(position),
            interactiveAccuracy: {
              ...accuracy.meta,
              analysisOverlay: accuracy.analysisOverlay || null,
            },
          }, token);
          if (!response) return [];
          deps.requestExecutor.traceInteractiveAccuracy("getReferences", "response", fileId, response.meta, {
            requestKey,
            count: response.locations.length,
          });
          traceRuntime("monaco", "references-resolved", {
            fileId,
            line: position.lineNumber,
            col: position.column,
            requestKey,
            count: response.locations.length,
            fallbackReason: response.meta.fallbackReason || null,
            totalElapsedMs: Math.round((performance.now() - startedAt) * 10) / 10,
          });
          return resolveMonacoLocations(response.locations);
        },
      });

      state.monaco.languages.registerHoverProvider(languageId, {
        provideHover: async (model: any, position: any, token: MonacoCancellationTokenLike) => {
          const fileId = tryGetModelFileId(model, "hover");
          if (!fileId) return null;
          const start = await deps.highlight.beginProgressiveInteractiveAccuracy(fileId, "hover", token);
          if (!start.immediateDecision.proceed) {
            deps.requestExecutor.traceInteractiveAccuracy("getHover", "blocked", fileId, start.immediateDecision.meta);
            return null;
          }
          deps.requestExecutor.traceInteractiveAccuracy("getHover", "decision", fileId, start.immediateDecision.meta);
          if (start.immediateDecision.meta.analysisRoute === "precise") {
            const prepared = await deps.progressive.requestPreparedOrProgressiveResponse(
              "hover",
              model,
              fileId,
              position,
              start.immediateDecision,
              token,
            );
            if (!prepared?.response.hover) {
              deps.progressive.clearProgressiveKind("hover");
              return null;
            }
            const session = prepared.session || deps.progressive.progressiveSessions.beginSession({
              kind: "hover",
              model,
              fileId,
              position,
              enforceCursorPosition: false,
            });
            deps.progressive.activateProgressivePrecisePhase("hover", session, position, prepared.payloadKey);
            deps.requestExecutor.traceInteractiveAccuracy("getHover", "response", fileId, prepared.response.meta, {
              hasHover: true,
              reusedPreparedResult: prepared.reusedPreparedResult,
            });
            return {
              range: toMonacoRange(state.monaco, prepared.response.hover.range),
              contents: prepared.response.hover.markdown.map((value) => ({ value })),
            };
          }

          const immediate = await deps.progressive.requestProgressiveInteractiveResponse(
            "hover",
            model,
            fileId,
            position,
            start.immediateDecision,
            token,
          );
          if (!immediate) {
            deps.progressive.clearProgressiveKind("hover");
            return null;
          }
          if (!start.preciseUpgradePromise) {
            deps.requestExecutor.traceInteractiveAccuracy("getHover", "response", fileId, immediate.meta, {
              hasHover: !!immediate.hover,
            });
            return immediate.hover
              ? {
                  range: toMonacoRange(state.monaco, immediate.hover.range),
                  contents: immediate.hover.markdown.map((value) => ({ value })),
                }
              : null;
          }

          const session = deps.progressive.progressiveSessions.beginSession({
            kind: "hover",
            model,
            fileId,
            position,
            enforceCursorPosition: false,
          });
          deps.progressive.progressiveSessions.setPhase(session, "pending-precise", {
            lastPayloadKey: deps.progressive.computeProgressivePayloadKey(immediate),
          });
          deps.progressive.statusOverlay.show("hover", position, "pending-precise");
          void deps.progressive.handleHoverPreciseUpgrade(session, model, fileId, position, start);
          deps.requestExecutor.traceInteractiveAccuracy("getHover", "response", fileId, immediate.meta, {
            hasHover: !!immediate.hover,
          });
          return immediate.hover
            ? {
                range: toMonacoRange(state.monaco, immediate.hover.range),
                contents: immediate.hover.markdown.map((value) => ({ value })),
              }
            : null;
        },
      });

      state.monaco.languages.registerCompletionItemProvider(languageId, {
        triggerCharacters: [".", ":", "[", "#", "_"],
        provideCompletionItems: async (model: any, position: any, _context: any, token: MonacoCancellationTokenLike) => {
          const fileId = tryGetModelFileId(model, "completion");
          if (!fileId) return { suggestions: [] };
          if (!deps.workbench.isEditorEditableContext()) {
            const accuracy = await deps.highlight.ensureInteractiveAccuracyReady(fileId, "completion", token);
            if (!accuracy.proceed) {
              deps.requestExecutor.traceInteractiveAccuracy("getCompletions", "blocked", fileId, accuracy.meta);
              return { suggestions: [] };
            }
            deps.requestExecutor.traceInteractiveAccuracy("getCompletions", "decision", fileId, accuracy.meta);
            const response = await deps.requestExecutor.requestInteractiveLs(model, `completion:${fileId}`, "getCompletions", {
              fileId,
              position: deps.requestExecutor.toWorkerPosition(position),
              interactiveAccuracy: {
                ...accuracy.meta,
                analysisOverlay: accuracy.analysisOverlay || null,
              },
            }, token);
            if (!response) return { suggestions: [] };
            deps.requestExecutor.traceInteractiveAccuracy("getCompletions", "response", fileId, response.meta, {
              count: response.items.length,
            });
            return {
              suggestions: deps.progressive.toCompletionSuggestions(state.monaco, response.items),
            };
          }
          const start = await deps.highlight.beginProgressiveInteractiveAccuracy(fileId, "completion", token);
          if (!start.immediateDecision.proceed) {
            deps.requestExecutor.traceInteractiveAccuracy("getCompletions", "blocked", fileId, start.immediateDecision.meta);
            return { suggestions: [] };
          }
          deps.requestExecutor.traceInteractiveAccuracy("getCompletions", "decision", fileId, start.immediateDecision.meta);
          if (start.immediateDecision.meta.analysisRoute === "precise") {
            const prepared = await deps.progressive.requestPreparedOrProgressiveResponse(
              "completion",
              model,
              fileId,
              position,
              start.immediateDecision,
              token,
            );
            if (!prepared) {
              deps.progressive.clearProgressiveKind("completion");
              return { suggestions: [] };
            }
            const session = prepared.session || deps.progressive.progressiveSessions.beginSession({
              kind: "completion",
              model,
              fileId,
              position,
              enforceCursorPosition: true,
            });
            deps.progressive.activateProgressivePrecisePhase("completion", session, position, prepared.payloadKey);
            deps.requestExecutor.traceInteractiveAccuracy("getCompletions", "response", fileId, prepared.response.meta, {
              count: prepared.response.items.length,
              reusedPreparedResult: prepared.reusedPreparedResult,
            });
            return {
              suggestions: deps.progressive.toCompletionSuggestions(state.monaco, prepared.response.items),
            };
          }
          const immediate = await deps.progressive.requestProgressiveInteractiveResponse(
            "completion",
            model,
            fileId,
            position,
            start.immediateDecision,
            token,
          );
          if (!immediate) {
            deps.progressive.clearProgressiveKind("completion");
            return { suggestions: [] };
          }
          if (!start.preciseUpgradePromise) {
            deps.requestExecutor.traceInteractiveAccuracy("getCompletions", "response", fileId, immediate.meta, {
              count: immediate.items.length,
            });
            return {
              suggestions: deps.progressive.toCompletionSuggestions(state.monaco, immediate.items),
            };
          }
          const session = deps.progressive.progressiveSessions.beginSession({
            kind: "completion",
            model,
            fileId,
            position,
            enforceCursorPosition: true,
          });
          deps.progressive.progressiveSessions.setPhase(session, "pending-precise", {
            lastPayloadKey: deps.progressive.computeProgressivePayloadKey(immediate),
          });
          deps.progressive.statusOverlay.show("completion", position, "pending-precise");
          void deps.progressive.handleCompletionPreciseUpgrade(session, model, fileId, position, start, immediate);
          deps.requestExecutor.traceInteractiveAccuracy("getCompletions", "response", fileId, immediate.meta, {
            count: immediate.items.length,
          });
          return {
            suggestions: deps.progressive.toCompletionSuggestions(state.monaco, immediate.items),
          };
        },
      });

      state.monaco.languages.registerSignatureHelpProvider(languageId, {
        signatureHelpTriggerCharacters: ["(", ","],
        signatureHelpRetriggerCharacters: [","],
        provideSignatureHelp: async (model: any, position: any, token: MonacoCancellationTokenLike) => {
          const fileId = tryGetModelFileId(model, "signature-help");
          if (!fileId) return { value: null, dispose: () => {} };
          const start = await deps.highlight.beginProgressiveInteractiveAccuracy(fileId, "signature", token);
          if (!start.immediateDecision.proceed) {
            deps.requestExecutor.traceInteractiveAccuracy("getSignatureHelp", "blocked", fileId, start.immediateDecision.meta);
            return { value: null, dispose: () => {} };
          }
          deps.requestExecutor.traceInteractiveAccuracy("getSignatureHelp", "decision", fileId, start.immediateDecision.meta);
          if (start.immediateDecision.meta.analysisRoute === "precise") {
            const prepared = await deps.progressive.requestPreparedOrProgressiveResponse(
              "signature",
              model,
              fileId,
              position,
              start.immediateDecision,
              token,
            );
            if (!prepared?.response.help) {
              deps.progressive.clearProgressiveKind("signature");
              return { value: null, dispose: () => {} };
            }
            const session = prepared.session || deps.progressive.progressiveSessions.beginSession({
              kind: "signature",
              model,
              fileId,
              position,
              enforceCursorPosition: true,
            });
            deps.progressive.activateProgressivePrecisePhase("signature", session, position, prepared.payloadKey);
            deps.requestExecutor.traceInteractiveAccuracy("getSignatureHelp", "response", fileId, prepared.response.meta, {
              signatureCount: prepared.response.help.signatures.length,
              reusedPreparedResult: prepared.reusedPreparedResult,
            });
            return {
              value: {
                signatures: prepared.response.help.signatures,
                activeSignature: prepared.response.help.activeSignature,
                activeParameter: prepared.response.help.activeParameter,
              },
              dispose: () => {},
            };
          }
          const immediate = await deps.progressive.requestProgressiveInteractiveResponse(
            "signature",
            model,
            fileId,
            position,
            start.immediateDecision,
            token,
          );
          if (!immediate) {
            deps.progressive.clearProgressiveKind("signature");
            return { value: null, dispose: () => {} };
          }
          if (!start.preciseUpgradePromise) {
            deps.requestExecutor.traceInteractiveAccuracy("getSignatureHelp", "response", fileId, immediate.meta, {
              signatureCount: immediate.help?.signatures.length || 0,
            });
            return immediate.help
              ? {
                  value: {
                    signatures: immediate.help.signatures,
                    activeSignature: immediate.help.activeSignature,
                    activeParameter: immediate.help.activeParameter,
                  },
                  dispose: () => {},
                }
              : { value: null, dispose: () => {} };
          }
          const session = deps.progressive.progressiveSessions.beginSession({
            kind: "signature",
            model,
            fileId,
            position,
            enforceCursorPosition: true,
          });
          deps.progressive.progressiveSessions.setPhase(session, "pending-precise", {
            lastPayloadKey: deps.progressive.computeProgressivePayloadKey(immediate),
          });
          deps.progressive.statusOverlay.show("signature", position, "pending-precise");
          void deps.progressive.handleSignaturePreciseUpgrade(session, model, fileId, position, start);
          deps.requestExecutor.traceInteractiveAccuracy("getSignatureHelp", "response", fileId, immediate.meta, {
            signatureCount: immediate.help?.signatures.length || 0,
          });
          return immediate.help
            ? {
                value: {
                  signatures: immediate.help.signatures,
                  activeSignature: immediate.help.activeSignature,
                  activeParameter: immediate.help.activeParameter,
                },
                dispose: () => {},
              }
            : { value: null, dispose: () => {} };
        },
      });

      state.monaco.languages.registerDocumentSymbolProvider(languageId, {
        provideDocumentSymbols: async (model: any) => {
          const fileId = tryGetModelFileId(model, "document-symbols");
          if (!fileId) return [];
          const symbols = await state.lsClient.request("getDocumentSymbols", { fileId });
          return symbols.map((item: ViewerV2OutlineItem) => ({
            name: item.name,
            detail: item.kind,
            kind:
              item.kind === "function"
                ? state.monaco.languages.SymbolKind.Function
                : item.kind === "struct"
                  ? state.monaco.languages.SymbolKind.Struct
                  : item.kind === "field"
                    ? state.monaco.languages.SymbolKind.Field
                    : item.kind === "parameter"
                      ? state.monaco.languages.SymbolKind.Variable
                      : item.kind === "variable"
                        ? state.monaco.languages.SymbolKind.Variable
                        : item.kind === "macro" || item.kind === "pragma"
                          ? state.monaco.languages.SymbolKind.Constant
                          : state.monaco.languages.SymbolKind.Namespace,
            range: toMonacoRange(state.monaco, item.range),
            selectionRange: toMonacoRange(state.monaco, item.range),
            children: [],
          }));
        },
      });

      state.monaco.languages.registerDocumentSemanticTokensProvider(languageId, {
        getLegend: () => ({
          tokenTypes: [...SEMANTIC_TOKEN_LEGEND.tokenTypes],
          tokenModifiers: [...SEMANTIC_TOKEN_LEGEND.tokenModifiers],
        }),
        onDidChange: state.semanticTokensDidChange.event,
        provideDocumentSemanticTokens: async (model: any, _lastResultId: any, token: MonacoCancellationTokenLike) => {
          const fileId = tryGetModelFileId(model, "semantic-tokens");
          if (!fileId) {
            return { data: new Uint32Array() };
          }
          traceRuntime("monaco", "semantic-tokens-provider-request", { fileId });
          try {
            const semantic = await deps.requestExecutor.requestInteractiveLs(model, `semantic-tokens:${fileId}`, "getSemanticTokens", { fileId }, token);
            if (!semantic) {
              return { data: state.semanticTokenCacheByFileId.get(fileId) || new Uint32Array() };
            }
            const encoded = encodeSemanticTokens(semantic);
            state.semanticTokenCacheByFileId.set(fileId, encoded);
            return { data: encoded };
          } catch (error) {
            if (deps.isLsRequestCancelledError(error)) {
              return { data: state.semanticTokenCacheByFileId.get(fileId) || new Uint32Array() };
            }
            console.warn("[shader-viewer-v2] semantic token request failed", { fileId, error });
            return { data: state.semanticTokenCacheByFileId.get(fileId) || new Uint32Array() };
          }
        },
        releaseDocumentSemanticTokens: () => {},
      });
    }
    traceRuntime("monaco", "register-providers-complete", {
      languageCount: languageIds.length,
    });
  }

  return {
    registerProviders,
  };
}
