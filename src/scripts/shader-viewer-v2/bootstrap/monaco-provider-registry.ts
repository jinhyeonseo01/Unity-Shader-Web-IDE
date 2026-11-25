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
import { SEMANTIC_TOKEN_LEGEND } from "./constants";
import { consumePreparedVisibleSemanticTokens } from "./preprocess-presentation-state";
import { encodeSemanticTokens } from "./semantic-token-encoding";
import { indexHover, indexOutline, indexSemanticTokens, isWorkspaceAnalyzableFile, workspaceCompletions, workspaceHover, workspaceOutline, workspaceSemanticTokens, workspaceSignatureHelp } from "./index-v5-bridge"; // definition/references: strict-navigation-controller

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
      awaitVisibleSemanticTokensForCurrentFile: (
        fileId: string,
        cancelToken: MonacoCancellationTokenLike | null | undefined,
      ) => Promise<ViewerV2SemanticTokens | null>;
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
      resolveReferenceLocationsAtPosition: (
        model: any,
        fileId: string,
        position: { lineNumber: number; column: number },
        options?: {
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

  function tryGetModelFileId(model: any): string | null {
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
          const fileId = tryGetModelFileId(model);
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
          const fileId = tryGetModelFileId(model);
          if (!fileId) return [];
          const locations = await deps.strictNavigation.resolveReferenceLocationsAtPosition(
            model,
            fileId,
            position,
            {
              cancelToken: token,
              requestKey: `references:${fileId}`,
            },
          );
          return resolveMonacoLocations(locations);
        },
      });

      state.monaco.languages.registerHoverProvider(languageId, {
        provideHover: async (model: any, position: any, token: MonacoCancellationTokenLike) => {
          const fileId = tryGetModelFileId(model);
          if (!fileId) return null;
          const indexedHover = (await indexHover(fileId, position.lineNumber, position.column))
            ?? (await workspaceHover(fileId, String(model?.getValue?.() ?? ""), position.lineNumber, position.column));
          if (indexedHover) {
            const defined = indexedHover.location ? `${indexedHover.location.fileId}:${indexedHover.location.line}` : "";
            return {
              contents: [
                { value: `\`\`\`hlsl\n${indexedHover.title}\n\`\`\`` },
                { value: `${indexedHover.kind} · \`${defined}\`` },
              ],
            };
          }
          return null;
        },
      });

      state.monaco.languages.registerCompletionItemProvider(languageId, {
        triggerCharacters: [".", ":", "[", "#", "_"],
        provideCompletionItems: async (model: any, position: any, _context: any, token: MonacoCancellationTokenLike) => {
          const fileId = tryGetModelFileId(model);
          if (!fileId) return { suggestions: [] };
          // Workspace files: scope- and type-aware completion from the new core.
          const core = await workspaceCompletions(fileId, String(model?.getValue?.() ?? ""), position.lineNumber, position.column);
          if (core && core.length > 0) {
            const word = model.getWordUntilPosition(position);
            const range = new state.monaco.Range(position.lineNumber, word.startColumn, position.lineNumber, word.endColumn);
            const K = state.monaco.languages.CompletionItemKind;
            const kindOf: Record<string, number> = { function: K.Function, method: K.Method, field: K.Field, variable: K.Variable, parameter: K.Variable, struct: K.Struct, typedef: K.TypeParameter, cbuffer: K.Module, macro: K.Constant };
            return { suggestions: core.map((c) => ({ label: c.label, kind: kindOf[c.kind] ?? K.Text, detail: c.detail, insertText: c.label, range })) };
          }
          return { suggestions: [] };
        },
      });

      state.monaco.languages.registerSignatureHelpProvider(languageId, {
        signatureHelpTriggerCharacters: ["(", ","],
        signatureHelpRetriggerCharacters: [","],
        provideSignatureHelp: async (model: any, position: any, token: MonacoCancellationTokenLike) => {
          const fileId = tryGetModelFileId(model);
          if (!fileId) return null;
          // Workspace files: overloads of the enclosing call from the new core.
          const core = await workspaceSignatureHelp(fileId, String(model?.getValue?.() ?? ""), position.lineNumber, position.column);
          if (core) {
            return {
              value: {
                signatures: core.signatures.map((sig) => ({ label: sig.label, parameters: sig.parameters.map((p) => ({ label: p })) })),
                activeSignature: core.activeSignature,
                activeParameter: core.activeParameter,
              },
              dispose: () => {},
            };
          }
          return null;
        },
      });

      state.monaco.languages.registerDocumentSymbolProvider(languageId, {
        provideDocumentSymbols: async (model: any) => {
          const fileId = tryGetModelFileId(model);
          if (!fileId) return [];
          // Workspace worker or Index v5.
          const core = isWorkspaceAnalyzableFile(fileId)
            ? await workspaceOutline(fileId, String(model?.getValue?.() ?? ""))
            : await indexOutline(fileId);
          const symbols = core ?? [];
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
          const fileId = tryGetModelFileId(model);
          if (!fileId) {
            return { data: new Uint32Array() };
          }
          // Package files: semantic tokens projected from the Index v5 resolution.
          const indexed = (await indexSemanticTokens(fileId, SEMANTIC_TOKEN_LEGEND))
            ?? (await workspaceSemanticTokens(fileId, String(model?.getValue?.() ?? ""), SEMANTIC_TOKEN_LEGEND));
          if (indexed) {
            traceRuntime("monaco", "semantic-tokens-index-v5", { fileId, tokens: indexed.length / 5 });
            return { data: indexed };
          }
          return { data: new Uint32Array() };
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
