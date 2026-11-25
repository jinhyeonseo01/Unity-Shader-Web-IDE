import type { ViewerV2InactiveBranchRanges } from "../types";
import { indexInactiveRanges, packageInactiveRanges, workspaceInactiveRanges } from "./index-v5-bridge";
import { isEffectiveInactiveBranchRangeDimmingEnabled } from "./highlight-macro-state";
import { getLiveModelForFile, getTrackedModelFileIds, getTrackedModelVersion } from "./model-registry";
import type { HighlightPreprocessAnalysisDeps } from "./preprocess-analysis-types";
import type { RuntimeState } from "./runtime-state";

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

// Presents the current file's analysis: inactive preprocessor ranges as
// decorations (semantic tokens come from the Monaco provider directly).
export function createPreprocessPresentationController(
  state: RuntimeState,
  deps: HighlightPreprocessAnalysisDeps,
) {
  // Inactive ranges from the new core. The index holds one profile, the one
  // without keywords (its manifest `profiles[0]`), so it answers only when no
  // keyword is selected; otherwise package files are re-analyzed under the
  // selected keywords. Workspace files are always analyzed under them.
  async function requestInactiveBranchRangesForFile(fileId: string): Promise<ViewerV2InactiveBranchRanges | null> {
    const liveModel = fileId ? getLiveModelForFile(state, fileId) : null;
    if (!liveModel) {
      return null;
    }
    const requestVersion = getTrackedModelVersion(state, fileId);
    const onIndexProfile = state.highlightEnabledMacros.size === 0;
    const ranges = (onIndexProfile ? await indexInactiveRanges(fileId) : await packageInactiveRanges(fileId))
      ?? (await workspaceInactiveRanges(fileId, String(liveModel.getValue?.() ?? "")));
    if (!ranges || getTrackedModelVersion(state, fileId) !== requestVersion) {
      return null;
    }
    return { fileId, docVersion: requestVersion, ranges };
  }

  function clearInactiveBranchRangeDecorationsForFile(fileId: string): void {
    const model = getLiveModelForFile(state, fileId);
    const previous = state.inactiveBranchRangeDecorationIdsByFileId.get(fileId) || [];
    if (model && typeof model.deltaDecorations === "function" && previous.length > 0) {
      model.deltaDecorations(previous, []);
    }
    state.inactiveBranchRangeDecorationIdsByFileId.delete(fileId);
  }

  function clearAllInactiveBranchRangeDecorations(): void {
    const fileIds = new Set<string>([
      ...state.inactiveBranchRangeDecorationIdsByFileId.keys(),
      ...getTrackedModelFileIds(state),
    ]);
    for (const fileId of fileIds) {
      clearInactiveBranchRangeDecorationsForFile(fileId);
    }
  }

  function applyInactiveBranchRangeDecorationsForFile(
    fileId: string,
    payload: ViewerV2InactiveBranchRanges | null | undefined,
  ): void {
    const model = getLiveModelForFile(state, fileId);
    if (!model || typeof model.deltaDecorations !== "function") {
      state.inactiveBranchRangeDecorationIdsByFileId.delete(fileId);
      return;
    }
    const previous = state.inactiveBranchRangeDecorationIdsByFileId.get(fileId) || [];
    const lineCount = Math.max(1, Number(model.getLineCount?.() || 1));
    const stickiness = state.monaco.editor?.TrackedRangeStickiness?.NeverGrowsWhenTypingAtEdges;
    const decorations = !isEffectiveInactiveBranchRangeDimmingEnabled(state) || !payload
      ? []
      : payload.ranges.map((range) => {
        const startLine = clamp(Math.floor(Number(range.startLine || 0)), 1, lineCount);
        const endLine = clamp(Math.floor(Number(range.endLine || 0)), startLine, lineCount);
        const endColumn = Math.max(1, Number(model.getLineMaxColumn?.(endLine) || 1));
        return {
          range: new state.monaco.Range(startLine, 1, endLine, endColumn),
          options: {
            inlineClassName: "shader-viewer-v2-inactive-branch-range",
            stickiness,
          },
        };
      });
    const nextIds = model.deltaDecorations(previous, decorations);
    if (nextIds.length > 0) {
      state.inactiveBranchRangeDecorationIdsByFileId.set(fileId, nextIds);
    } else {
      state.inactiveBranchRangeDecorationIdsByFileId.delete(fileId);
    }
  }

  async function refreshInactiveBranchRangeDecorationsForFile(
    fileId: string,
    options?: { forceRequest?: boolean },
  ): Promise<void> {
    if (!fileId) {
      return;
    }
    if (!isEffectiveInactiveBranchRangeDimmingEnabled(state)) {
      clearInactiveBranchRangeDecorationsForFile(fileId);
      return;
    }
    const cached = state.inactiveBranchRangesByFileId.get(fileId);
    if (!options?.forceRequest && cached && cached.docVersion === getTrackedModelVersion(state, fileId)) {
      applyInactiveBranchRangeDecorationsForFile(fileId, cached);
      return;
    }
    try {
      const payload = await requestInactiveBranchRangesForFile(fileId);
      if (!payload) {
        return;
      }
      state.inactiveBranchRangesByFileId.set(fileId, payload);
      if (state.documentState.currentFileId === fileId) {
        applyInactiveBranchRangeDecorationsForFile(fileId, payload);
      }
    } catch (error) {
      console.warn("[shader-viewer-v2] inactive branch ranges failed", { fileId, error });
    }
  }

  async function refreshInactiveRangesForActiveFile(options?: { forceRequest?: boolean }): Promise<void> {
    const currentFileId = state.documentState.currentFileId;
    if (!currentFileId) {
      clearAllInactiveBranchRangeDecorations();
      return;
    }
    await refreshInactiveBranchRangeDecorationsForFile(currentFileId, options);
  }

  // The file became the visible one: refresh its semantic tokens and inactive ranges.
  async function activateVisibleFile(
    fileId: string,
    options?: { awaitDecorations?: boolean; refreshSemanticTokens?: boolean },
  ): Promise<void> {
    if (!fileId) {
      clearAllInactiveBranchRangeDecorations();
      return;
    }
    if (options?.refreshSemanticTokens !== false && state.documentState.currentFileId === fileId) {
      deps.refreshSemanticTokensForActiveModel(state);
    }
    const refresh = refreshInactiveBranchRangeDecorationsForFile(fileId, { forceRequest: true });
    if (options?.awaitDecorations !== false) {
      await refresh;
    }
  }

  return {
    activateVisibleFile,
    clearAllInactiveBranchRangeDecorations,
    clearInactiveBranchRangeDecorationsForFile,
    refreshInactiveBranchRangeDecorationsForFile,
    refreshInactiveRangesForActiveFile,
    requestInactiveBranchRangesForFile,
  };
}
