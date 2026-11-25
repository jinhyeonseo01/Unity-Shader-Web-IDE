import { indexSearchEntries } from "./index-v5-bridge";
import { collectIndexKindOptions } from "../index/symbol-index-model";
import { resetSymbolIndexQueryCache } from "../index/symbol-index-query";
import type { getViewerV2Text } from "../i18n";
import { PROJECT_SYMBOL_HYDRATION_DELAY_FALLBACK_MS, PROJECT_SYMBOL_HYDRATION_IDLE_TIMEOUT_MS } from "./constants";
import type { RuntimeState } from "./runtime-state";
import { traceRuntime } from "../runtime-trace";

type TextFn = (
  state: RuntimeState,
  key: Parameters<typeof getViewerV2Text>[1],
  params?: Record<string, string | number>,
) => string;

export type ProjectSymbolHydrationControllerDeps = {
  text: TextFn;
  setStatus: (state: RuntimeState, text: string) => void;
  syncProjectSymbolUiState: (state: RuntimeState) => void;
  scheduleActiveFileStatusRefresh: (state: RuntimeState, delayMs: number) => void;
};

export type ProjectSymbolHydrationController = {
  requestProjectSymbolHydration: () => Promise<void>;
  scheduleProjectSymbolHydration: () => void;
};

function applyProjectIndexEntries(
  state: RuntimeState,
  entries: RuntimeState["projectIndexEntries"],
): void {
  state.projectIndexEntries = entries;
  state.indexKindOptions = collectIndexKindOptions(entries);
  state.indexKindOptionsRenderKey = "";
  resetSymbolIndexQueryCache(state.indexQueryCache, entries);
}

// Loads the Index page's symbol rows from Index v5 once the viewer is idle.
export function createProjectSymbolHydrationController(
  state: RuntimeState,
  deps: ProjectSymbolHydrationControllerDeps,
): ProjectSymbolHydrationController {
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

  // Index page entries from Index v5 (symbol search rows).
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
