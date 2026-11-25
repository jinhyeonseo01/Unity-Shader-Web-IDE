import { loadProjectSymbolsWithCache, type ViewerV2LoadedProjectSymbols, type ViewerV2SymbolLoadMessages, type ViewerV2SymbolLoadProgress } from "../symbol-index-loader";
import { indexSearchEntries } from "./index-v5-bridge";
import { isViewerV2SymbolLoadError, type ViewerV2SymbolLoadFailureKind } from "../symbol-index-loader-shared";
import { buildProjectIndexEntries as buildProjectIndexEntriesFromDomains, collectIndexKindOptions } from "../index/symbol-index-model";
import { resetSymbolIndexQueryCache } from "../index/symbol-index-query";
import { getViewerV2Text, type ViewerV2Locale } from "../i18n";
import { PROJECT_SYMBOL_HYDRATION_DELAY_FALLBACK_MS, PROJECT_SYMBOL_HYDRATION_IDLE_TIMEOUT_MS } from "./constants";
import type { ProjectConfigEpochReason } from "./project-config-epoch";
import type { RuntimeState } from "./runtime-state";
import { traceRuntime, traceRuntimeError } from "../runtime-trace";
import { buildProjectSymbolSnapshotId } from "./semantic-environment";

type TextFn = (
  state: RuntimeState,
  key: Parameters<typeof getViewerV2Text>[1],
  params?: Record<string, string | number>,
) => string;

type ProjectSymbolHydrationFailurePhase = "load" | "configure";

export type ProjectSymbolHydrationControllerDeps = {
  text: TextFn;
  setStatus: (state: RuntimeState, text: string) => void;
  configureProjectState: (
    state: RuntimeState,
    payload: Pick<ViewerV2LoadedProjectSymbols, "domains" | "types" | "bindings">,
    reason: ProjectConfigEpochReason,
    projectSnapshotId: string | null,
  ) => Promise<void>;
  syncProjectSymbolUiState: (state: RuntimeState) => void;
  refreshSemanticTokensForActiveModel: () => void;
  scheduleActiveFileStatusRefresh: (state: RuntimeState, delayMs: number) => void;
  showProjectSymbolsLoadingPopup: (state: RuntimeState) => void;
  updateProjectSymbolsLoadingProgress: (state: RuntimeState, progress: ViewerV2SymbolLoadProgress) => void;
  removeProjectSymbolsLoadingPopup: (state: RuntimeState) => void;
  loadProjectSymbols?: (
    manifest: RuntimeState["manifest"],
    onProgress?: (progress: ViewerV2SymbolLoadProgress) => void,
    messages?: ViewerV2SymbolLoadMessages,
  ) => Promise<ViewerV2LoadedProjectSymbols>;
};

export type ProjectSymbolHydrationController = {
  requestProjectSymbolHydration: () => Promise<void>;
  scheduleProjectSymbolHydration: () => void;
};

type InstalledProjectSymbolSnapshot = {
  snapshotId: string;
  loaded: ViewerV2LoadedProjectSymbols;
};

function resolveFailureKind(error: unknown): ViewerV2SymbolLoadFailureKind | null {
  return isViewerV2SymbolLoadError(error) ? error.kind : null;
}

function resolveFailureStatusKey(
  phase: ProjectSymbolHydrationFailurePhase,
  kind: ViewerV2SymbolLoadFailureKind | null,
): Parameters<typeof getViewerV2Text>[1] {
  if (kind === "servedTreeMismatch") {
    return phase === "configure"
      ? "status.symbol.refreshFailed.servedTreeMismatch.withReason"
      : "status.symbol.failed.servedTreeMismatch.withReason";
  }
  return phase === "configure"
    ? "status.symbol.refreshFailed.withReason"
    : "status.symbol.failed.withReason";
}

function createProjectSymbolLoadMessages(locale: ViewerV2Locale): ViewerV2SymbolLoadMessages {
  return {
    indexMetadata: (loaded, total) => getViewerV2Text(locale, "loading.progress.indexMetadata", { loaded, total }),
    chunkPayloads: () => getViewerV2Text(locale, "loading.progress.chunksPayload"),
    chunks: (loaded, total) => getViewerV2Text(locale, "loading.progress.chunks", { loaded, total }),
  };
}

function applyProjectIndexEntries(
  state: RuntimeState,
  entries: ReturnType<typeof buildProjectIndexEntriesFromDomains>,
): void {
  state.projectIndexEntries = entries;
  state.indexKindOptions = collectIndexKindOptions(entries);
  state.indexKindOptionsRenderKey = "";
  resetSymbolIndexQueryCache(state.indexQueryCache, entries);
}

function installHydratedProjectSymbols(
  state: RuntimeState,
  loaded: ViewerV2LoadedProjectSymbols,
  snapshotId: string,
): void {
  state.projectSymbolsReady = true;
  state.projectSymbolsFailed = false;
  state.projectSymbolRefreshFailed = false;
  state.projectSymbolLastFailurePhase = null;
  state.projectSymbolLastFailureKind = null;
  state.projectSymbolLastFailureMessage = null;
  state.projectSymbolCount = loaded.symbolCount;
  state.projectReferenceCount = loaded.referenceCount;
  state.projectChunkCount = loaded.chunkCount;
  state.projectSemanticSnapshotId = snapshotId;
  if (state.projectIndexSource === "v2") {
    applyProjectIndexEntries(
      state,
      buildProjectIndexEntriesFromDomains(loaded.domains, {
        isFileVisible: (fileId) => state.documentState.filesById.has(fileId),
      }),
    );
  }
}

function clearInstalledProjectSymbols(state: RuntimeState): void {
  state.projectSymbolsReady = false;
  state.projectSymbolsFailed = true;
  state.projectSymbolRefreshFailed = false;
  state.projectSymbolCount = 0;
  state.projectReferenceCount = 0;
  state.projectChunkCount = 0;
  state.projectSemanticSnapshotId = null;
  if (state.projectIndexSource === "v2") applyProjectIndexEntries(state, []);
}

async function tryRestoreInstalledProjectSymbols(
  state: RuntimeState,
  deps: ProjectSymbolHydrationControllerDeps,
  installedSnapshot: InstalledProjectSymbolSnapshot | null,
): Promise<boolean> {
  if (!installedSnapshot) return false;
  try {
    await deps.configureProjectState(state, {
      domains: installedSnapshot.loaded.domains,
      types: installedSnapshot.loaded.types,
      bindings: installedSnapshot.loaded.bindings,
    }, "project-symbol-restore", installedSnapshot.snapshotId);
    state.projectSemanticSnapshotId = installedSnapshot.snapshotId;
    traceRuntime("bootstrap", "project-symbol-configure-restore-success", {
      snapshotId: installedSnapshot.snapshotId,
      symbolCount: installedSnapshot.loaded.symbolCount,
      referenceCount: installedSnapshot.loaded.referenceCount,
    });
    return true;
  } catch (error) {
    traceRuntimeError("bootstrap", "project-symbol-configure-restore-failed", error);
    return false;
  }
}

function finalizeHydrationFailure(
  state: RuntimeState,
  deps: ProjectSymbolHydrationControllerDeps,
  phase: ProjectSymbolHydrationFailurePhase,
  error: unknown,
  hadInstalledSymbols: boolean,
): void {
  const message = error instanceof Error ? error.message : String(error);
  const failureKind = resolveFailureKind(error);
  state.projectSymbolLastFailurePhase = phase;
  state.projectSymbolLastFailureKind = failureKind;
  state.projectSymbolLastFailureMessage = message;
  if (!hadInstalledSymbols) {
    clearInstalledProjectSymbols(state);
    deps.setStatus(state, deps.text(state, resolveFailureStatusKey(phase, failureKind), { message }));
    deps.scheduleActiveFileStatusRefresh(state, 1800);
    return;
  }
  state.projectSymbolsReady = true;
  state.projectSymbolsFailed = false;
  state.projectSymbolRefreshFailed = true;
  deps.setStatus(state, deps.text(state, resolveFailureStatusKey(phase, failureKind), { message }));
  deps.scheduleActiveFileStatusRefresh(state, 1800);
}

export function createProjectSymbolHydrationController(
  state: RuntimeState,
  deps: ProjectSymbolHydrationControllerDeps,
): ProjectSymbolHydrationController {
  const loadProjectSymbols = deps.loadProjectSymbols || loadProjectSymbolsWithCache;
  let installedSnapshot: InstalledProjectSymbolSnapshot | null = null;

  async function hydrateProjectSymbolsInBackground(): Promise<void> {
    const hadInstalledSymbols = state.projectSymbolsReady;
    const progressMessages = createProjectSymbolLoadMessages(state.locale);
    deps.showProjectSymbolsLoadingPopup(state);
    deps.syncProjectSymbolUiState(state);
    traceRuntime("bootstrap", "project-symbol-hydration-start", {
      refreshMode: hadInstalledSymbols ? "refresh" : "initial",
    });

    let loaded: ViewerV2LoadedProjectSymbols;
    try {
      loaded = await loadProjectSymbols(
        state.manifest,
        (progress) => {
          deps.updateProjectSymbolsLoadingProgress(state, progress);
        },
        progressMessages,
      );
      traceRuntime("bootstrap", "project-symbol-load-success", {
        refreshMode: hadInstalledSymbols ? "refresh" : "initial",
        symbolCount: loaded.symbolCount,
        referenceCount: loaded.referenceCount,
        chunkCount: loaded.chunkCount,
        source: loaded.source,
      });
    } catch (error) {
      traceRuntimeError("bootstrap", "project-symbol-load-failed", error, {
        refreshMode: hadInstalledSymbols ? "refresh" : "initial",
        failureKind: resolveFailureKind(error),
        failureDetail: isViewerV2SymbolLoadError(error) ? error.detail : undefined,
      });
      deps.removeProjectSymbolsLoadingPopup(state);
      finalizeHydrationFailure(state, deps, "load", error, hadInstalledSymbols);
      deps.syncProjectSymbolUiState(state);
      console.warn("[shader-viewer-v2] project symbol hydration failed", {
        phase: "load",
        failureKind: resolveFailureKind(error),
        error,
      });
      return;
    }

    try {
      const snapshotId = buildProjectSymbolSnapshotId(loaded);
      traceRuntime("bootstrap", "project-symbol-configure-start", {
        refreshMode: hadInstalledSymbols ? "refresh" : "initial",
        snapshotId,
        symbolCount: loaded.symbolCount,
        referenceCount: loaded.referenceCount,
        chunkCount: loaded.chunkCount,
        currentProjectConfigEpoch: state.projectConfigEpoch,
      });
      await deps.configureProjectState(state, {
        domains: loaded.domains,
        types: loaded.types,
        bindings: loaded.bindings,
      }, "project-symbol-hydration", snapshotId);
      traceRuntime("bootstrap", "project-symbol-configure-success", {
        refreshMode: hadInstalledSymbols ? "refresh" : "initial",
        snapshotId,
        symbolCount: loaded.symbolCount,
        referenceCount: loaded.referenceCount,
        chunkCount: loaded.chunkCount,
        currentProjectConfigEpoch: state.projectConfigEpoch,
      });
      installHydratedProjectSymbols(state, loaded, snapshotId);
      installedSnapshot = { snapshotId, loaded };
      deps.removeProjectSymbolsLoadingPopup(state);
      deps.syncProjectSymbolUiState(state);
      traceRuntime("bootstrap", "project-symbol-install-success", {
        snapshotId,
        symbolCount: loaded.symbolCount,
        referenceCount: loaded.referenceCount,
        chunkCount: loaded.chunkCount,
      });

      const sourceLabel = loaded.source === "schema-4.0"
        ? deps.text(state, "status.symbol.source.chunks", { count: loaded.chunkCount })
        : loaded.source;
      deps.setStatus(state, deps.text(state, "status.symbol.ready", {
        symbolCount: loaded.symbolCount,
        referenceCount: loaded.referenceCount,
        sourceLabel,
      }));
      window.requestAnimationFrame(() => {
        deps.refreshSemanticTokensForActiveModel();
      });
      deps.scheduleActiveFileStatusRefresh(state, 1400);
    } catch (error) {
      traceRuntimeError("bootstrap", "project-symbol-configure-failed", error, {
        refreshMode: hadInstalledSymbols ? "refresh" : "initial",
        failureKind: resolveFailureKind(error),
      });
      if (hadInstalledSymbols) {
        await tryRestoreInstalledProjectSymbols(state, deps, installedSnapshot);
      }
      deps.removeProjectSymbolsLoadingPopup(state);
      finalizeHydrationFailure(state, deps, "configure", error, hadInstalledSymbols);
      deps.syncProjectSymbolUiState(state);
      console.warn("[shader-viewer-v2] project symbol hydration failed", {
        phase: "configure",
        failureKind: resolveFailureKind(error),
        error,
      });
      return;
    }
  }

  async function requestProjectSymbolHydration(): Promise<void> {
    if (state.projectSymbolHydrationInFlight) return;
    const isRetry = state.projectSymbolsFailed || state.projectSymbolRefreshFailed;
    const hadInstalledSymbols = state.projectSymbolsReady;
    state.projectSymbolHydrationInFlight = true;
    state.projectSymbolLastFailurePhase = null;
    state.projectSymbolLastFailureKind = null;
    state.projectSymbolLastFailureMessage = null;
    state.projectSymbolRefreshFailed = false;
    if (!hadInstalledSymbols) {
      state.projectSymbolsFailed = false;
    }
    deps.syncProjectSymbolUiState(state);
    if (hadInstalledSymbols) {
      deps.setStatus(state, deps.text(state, "status.symbol.refreshing"));
    } else if (isRetry) {
      deps.setStatus(state, deps.text(state, "status.symbol.retrying"));
    }
    try {
      await installIndexV5Entries();
    } finally {
      state.projectSymbolHydrationInFlight = false;
      deps.syncProjectSymbolUiState(state);
    }
  }

  // Index page entries from Index v5 (symbol search rows). No v2 symbol
  // tables are loaded (plan §4.3 V1b); this controller goes in V3.
  async function installIndexV5Entries(): Promise<void> {
    const entries = await indexSearchEntries();
    if (!entries || entries.length === 0) {
      state.projectSymbolsFailed = !state.projectSymbolsReady;
      return;
    }
    state.projectIndexSource = "v5";
    applyProjectIndexEntries(state, entries.filter((entry) => state.documentState.filesById.has(entry.fileId)));
    state.projectSymbolsReady = true;
    state.projectSymbolsFailed = false;
    state.projectSymbolCount = state.projectIndexEntries.length;
    traceRuntime("bootstrap", "project-index-v5-installed", { entries: state.projectIndexEntries.length });
    deps.syncProjectSymbolUiState(state);
    deps.scheduleActiveFileStatusRefresh(state, 0);
  }

  function scheduleProjectSymbolHydration(): void {
    const requestIdle =
      "requestIdleCallback" in window
        ? (window.requestIdleCallback?.bind(window) as
            | ((callback: IdleRequestCallback, options?: IdleRequestOptions) => number)
            | undefined)
        : undefined;
    if (requestIdle) {
      requestIdle(
        () => {
          void requestProjectSymbolHydration();
        },
        { timeout: PROJECT_SYMBOL_HYDRATION_IDLE_TIMEOUT_MS },
      );
      return;
    }
    window.setTimeout(() => {
      void requestProjectSymbolHydration();
    }, PROJECT_SYMBOL_HYDRATION_DELAY_FALLBACK_MS);
  }

  return {
    requestProjectSymbolHydration,
    scheduleProjectSymbolHydration,
  };
}
