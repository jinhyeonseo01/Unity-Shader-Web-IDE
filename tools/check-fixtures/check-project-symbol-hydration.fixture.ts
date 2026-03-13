import { createSymbolIndexQueryCache } from "../../src/scripts/shader-viewer-v2/index/symbol-index-query";
import { createProjectSymbolHydrationController } from "../../src/scripts/shader-viewer-v2/bootstrap/project-symbol-hydration-controller";
import type { RuntimeState } from "../../src/scripts/shader-viewer-v2/bootstrap/runtime-state";
import type { ViewerV2LoadedProjectSymbols, ViewerV2SymbolLoadProgress } from "../../src/scripts/shader-viewer-v2/symbol-index-loader";
import { ViewerV2SymbolLoadError } from "../../src/scripts/shader-viewer-v2/symbol-index-loader-shared";

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) {
    throw new Error(message);
  }
}

function createLoadedProjectSymbols(name: string, fileId = "Packages/test/File.hlsl"): ViewerV2LoadedProjectSymbols {
  return {
    domains: {
      macro: { symbols: [], references: [] },
      include: { symbols: [], references: [] },
      type: { symbols: [], references: [] },
      value: {
        symbols: [
          {
            symbolId: `sym:${name}`,
            symbolKey: `value:${name}`,
            fileId,
            kind: "function",
            name,
            range: {
              start: { line: 4, col: 2 },
              end: { line: 4, col: 2 + name.length },
            },
            signature: `float4 ${name}(float3 input)`,
            signatureHash: `sig:${name}`,
            detail: "float4",
            scopeId: "scope:file",
            sourceKind: "generated",
            branchState: "unknown",
          },
        ],
        references: [],
      },
    },
    types: [],
    bindings: [],
    symbolCount: 1,
    referenceCount: 0,
    typeCount: 0,
    bindingCount: 0,
    chunkCount: 3,
    versionDir: "test-version",
    buildVersion: "build-1",
    source: "schema-4.0",
  };
}

function createRuntimeStateStub(): RuntimeState {
  return {
    locale: "en",
    manifest: { versionDir: "test-version" },
    documentState: {
      filesById: new Map([
        ["Packages/test/File.hlsl", { fileId: "Packages/test/File.hlsl" }],
      ]),
    },
    projectSymbolsReady: false,
    projectSymbolsFailed: false,
    projectSymbolHydrationInFlight: false,
    projectSymbolRefreshFailed: false,
    projectSymbolLastFailurePhase: null,
    projectSymbolLastFailureKind: null,
    projectSymbolLastFailureMessage: null,
    projectSymbolCount: 0,
    projectReferenceCount: 0,
    projectChunkCount: 0,
    projectIndexEntries: [],
    indexQueryCache: createSymbolIndexQueryCache(),
    indexKindOptions: ["all"],
    indexKindOptionsRenderKey: "",
    layout: {},
  } as unknown as RuntimeState;
}

async function testFirstHydrationLoadFailure(): Promise<void> {
  const state = createRuntimeStateStub();
  const statusMessages: string[] = [];
  const syncEvents: string[] = [];
  const controller = createProjectSymbolHydrationController(state, {
    text: (_state, key, params) => `${key}${params?.message ? `:${params.message}` : ""}`,
    setStatus: (_state, message) => {
      statusMessages.push(message);
    },
    configureProjectState: async () => {
      throw new Error("configure should not run");
    },
    syncProjectSymbolUiState: () => {
      syncEvents.push("sync");
    },
    refreshSemanticTokensForActiveModel: () => {
      throw new Error("semantic refresh should not run on failure");
    },
    scheduleActiveFileStatusRefresh: () => {},
    showProjectSymbolsLoadingPopup: () => {},
    updateProjectSymbolsLoadingProgress: (_state, _progress: ViewerV2SymbolLoadProgress) => {},
    removeProjectSymbolsLoadingPopup: () => {},
    loadProjectSymbols: async () => {
      throw new Error("network down");
    },
  });

  await controller.requestProjectSymbolHydration();

  assert(state.projectSymbolsReady === false, "first load failure must not mark project symbols ready");
  assert(state.projectSymbolsFailed === true, "first load failure must mark failed state");
  assert(state.projectSymbolRefreshFailed === false, "first load failure must not mark refresh warning");
  assert(state.projectSymbolLastFailurePhase === "load", "first load failure must record load phase");
  assert(state.projectIndexEntries.length === 0, "first load failure must keep empty project index");
  assert(statusMessages.some((message) => message.includes("status.symbol.failed.withReason")), "first load failure must publish failed status");
  assert(syncEvents.length >= 2, "hydration controller must sync UI around initial failure");
}

async function testFirstHydrationServedTreeMismatchFailure(): Promise<void> {
  const state = createRuntimeStateStub();
  const statusMessages: string[] = [];
  const controller = createProjectSymbolHydrationController(state, {
    text: (_state, key, params) => `${key}${params?.message ? `:${params.message}` : ""}`,
    setStatus: (_state, message) => {
      statusMessages.push(message);
    },
    configureProjectState: async () => {
      throw new Error("configure should not run");
    },
    syncProjectSymbolUiState: () => {},
    refreshSemanticTokensForActiveModel: () => {
      throw new Error("semantic refresh should not run on failure");
    },
    scheduleActiveFileStatusRefresh: () => {},
    showProjectSymbolsLoadingPopup: () => {},
    updateProjectSymbolsLoadingProgress: () => {},
    removeProjectSymbolsLoadingPopup: () => {},
    loadProjectSymbols: async () => {
      throw new ViewerV2SymbolLoadError(
        "servedTreeMismatch",
        "served-tree mismatch during project symbol hydration index load (3 missing paths)",
        {
          missingPaths: ["/generated/test/domains/macro-index.json"],
          succeededPaths: ["/generated/test/domains/type-index.json"],
          versionDir: "test-version",
          buildVersion: "build-1",
        },
      );
    },
  });

  await controller.requestProjectSymbolHydration();

  assert(state.projectSymbolsFailed === true, "served-tree mismatch on first load must still enter failed state");
  assert(state.projectSymbolLastFailurePhase === "load", "served-tree mismatch must still be recorded as load phase");
  assert(state.projectSymbolLastFailureKind === "servedTreeMismatch", "served-tree mismatch must record its structured failure kind");
  assert(
    statusMessages.some((message) => message.includes("status.symbol.failed.servedTreeMismatch.withReason")),
    "served-tree mismatch must use mismatch-specific failed status copy",
  );
}

async function testRefreshConfigureFailureKeepsInstalledState(): Promise<void> {
  const state = createRuntimeStateStub();
  const configureCalls: string[] = [];
  const loadedInitial = createLoadedProjectSymbols("InitialWinner");
  const loadedRefresh = createLoadedProjectSymbols("RefreshedWinner");
  const queue = [loadedInitial, loadedRefresh];
  let configureAttempt = 0;
  let semanticRefreshCount = 0;

  const controller = createProjectSymbolHydrationController(state, {
    text: (_state, key, params) => `${key}${params?.message ? `:${params.message}` : ""}`,
    setStatus: () => {},
    configureProjectState: async (_state, payload) => {
      const chosen = payload.domains.value.symbols[0]?.name || "unknown";
      configureCalls.push(chosen);
      configureAttempt += 1;
      if (configureAttempt === 2) {
        throw new Error("configure exploded");
      }
    },
    syncProjectSymbolUiState: () => {},
    refreshSemanticTokensForActiveModel: () => {
      semanticRefreshCount += 1;
    },
    scheduleActiveFileStatusRefresh: () => {},
    showProjectSymbolsLoadingPopup: () => {},
    updateProjectSymbolsLoadingProgress: () => {},
    removeProjectSymbolsLoadingPopup: () => {},
    loadProjectSymbols: async () => {
      const next = queue.shift();
      if (!next) {
        throw new Error("load queue exhausted");
      }
      return next;
    },
  });

  await controller.requestProjectSymbolHydration();
  assert(state.projectSymbolsReady === true, "first install must mark ready");
  assert(state.projectIndexEntries.length === 1, "first install must populate project index");
  assert(state.projectIndexEntries[0]?.name === "InitialWinner", "first install must expose the first loaded symbol");
  assert(semanticRefreshCount === 1, "successful install must refresh semantic tokens");

  await controller.requestProjectSymbolHydration();

  assert(state.projectSymbolsReady === true, "refresh configure failure must keep ready state");
  assert(state.projectSymbolsFailed === false, "refresh configure failure must not enter first-load failed state");
  assert(state.projectSymbolRefreshFailed === true, "refresh configure failure must expose refresh warning");
  assert(state.projectSymbolLastFailurePhase === "configure", "refresh configure failure must record configure phase");
  assert(state.projectIndexEntries[0]?.name === "InitialWinner", "refresh configure failure must keep the previously installed index entries");
  assert(configureCalls.join(" -> ") === "InitialWinner -> RefreshedWinner -> InitialWinner", "configure failure must attempt to restore the previously installed payload");
}

async function main(): Promise<void> {
  const previousWindow = (globalThis as typeof globalThis & { window?: unknown }).window;
  const windowValue = {
    requestAnimationFrame: (callback: FrameRequestCallback) => {
      callback(0);
      return 0;
    },
    setTimeout,
  } as unknown as Window & typeof globalThis;
  (globalThis as typeof globalThis & { window?: unknown }).window = windowValue;
  try {
    await testFirstHydrationLoadFailure();
    await testFirstHydrationServedTreeMismatchFailure();
    await testRefreshConfigureFailureKeepsInstalledState();
  } finally {
    (globalThis as typeof globalThis & { window?: unknown }).window = previousWindow;
  }
}

void main();
