import { ShaderViewerV2LsClient } from "../ls/client";
import { traceRuntime } from "../runtime-trace";

type WorkerInitState = {
  lsClient: ShaderViewerV2LsClient;
  preciseAnalysisClient: ShaderViewerV2LsClient;
  runtimeTraceEnabled: boolean;
  preciseBranchTrackingEnabled: boolean;
  disablePersistedPreprocessCacheEnabled: boolean;
};

export type BootstrapWorkerClients = {
  lsClient: ShaderViewerV2LsClient;
  preciseAnalysisClient: ShaderViewerV2LsClient;
};

export function createLanguageServiceWorker(): Worker {
  return new Worker(new URL("../worker/ls-worker.ts", import.meta.url), { type: "module" });
}

export function createPreciseAnalysisWorker(): Worker {
  return new Worker(new URL("../worker/precise-analysis-worker.ts", import.meta.url), {
    type: "module",
  });
}

export function createWorkerClients(): BootstrapWorkerClients {
  traceRuntime("bootstrap", "worker-clients-create");
  return {
    lsClient: new ShaderViewerV2LsClient(createLanguageServiceWorker(), "interactive-ls"),
    preciseAnalysisClient: new ShaderViewerV2LsClient(createPreciseAnalysisWorker(), "precise-analysis"),
  };
}

export async function initializeWorkerClients(
  state: WorkerInitState,
  options: {
    enabledMacros: string[];
    verifyPersistedPreciseSnapshots: boolean;
  },
): Promise<void> {
  traceRuntime("bootstrap", "worker-init-start", {
    runtimeTraceEnabled: state.runtimeTraceEnabled,
    preciseBranchTrackingEnabled: state.preciseBranchTrackingEnabled,
    enabledMacroCount: options.enabledMacros.length,
    verifyPersistedPreciseSnapshots: options.verifyPersistedPreciseSnapshots,
    disablePersistedPreciseSnapshots: state.disablePersistedPreprocessCacheEnabled,
  });
  await Promise.all([
    state.lsClient.request("setRuntimeTraceEnabled", {
      enabled: state.runtimeTraceEnabled,
    }),
    state.preciseAnalysisClient.request("setRuntimeTraceEnabled", {
      enabled: state.runtimeTraceEnabled,
    }),
  ]);
  traceRuntime("bootstrap", "worker-init-phase", {
    phase: "setRuntimeTraceEnabled",
    enabled: state.runtimeTraceEnabled,
  });
  await Promise.all([
    state.lsClient.request("setPreprocessSnapshotCacheDebugMode", {
      verifyPersistedPreciseSnapshots: options.verifyPersistedPreciseSnapshots,
      disablePersistedPreciseSnapshots: state.disablePersistedPreprocessCacheEnabled,
    }),
    state.preciseAnalysisClient.request("setPreprocessSnapshotCacheDebugMode", {
      verifyPersistedPreciseSnapshots: options.verifyPersistedPreciseSnapshots,
      disablePersistedPreciseSnapshots: state.disablePersistedPreprocessCacheEnabled,
    }),
  ]);
  traceRuntime("bootstrap", "worker-init-phase", {
    phase: "setPreprocessSnapshotCacheDebugMode",
  });
  await Promise.all([
    state.lsClient.request("setHighlightAnalysisMode", {
      preciseBranchTracking: state.preciseBranchTrackingEnabled,
    }),
    state.preciseAnalysisClient.request("setHighlightAnalysisMode", {
      preciseBranchTracking: state.preciseBranchTrackingEnabled,
    }),
  ]);
  traceRuntime("bootstrap", "worker-init-phase", {
    phase: "setHighlightAnalysisMode",
    preciseBranchTrackingEnabled: state.preciseBranchTrackingEnabled,
  });
  await Promise.all([
    state.lsClient.request("setExternalMacros", {
      enabledMacros: options.enabledMacros,
      progressToken: null,
    }),
    state.preciseAnalysisClient.request("setExternalMacros", {
      enabledMacros: options.enabledMacros,
      progressToken: null,
    }),
  ]);
  traceRuntime("bootstrap", "worker-init-complete", {
    enabledMacroCount: options.enabledMacros.length,
  });
}

type WorkerClientsForRuntimeTraceSync = {
  lsClient: ShaderViewerV2LsClient;
  preciseAnalysisClient: ShaderViewerV2LsClient;
  runtimeTraceEnabled: boolean;
};

export async function syncRuntimeTraceEnabledToWorkers(
  state: WorkerClientsForRuntimeTraceSync,
): Promise<void> {
  traceRuntime("bootstrap", "worker-runtime-trace-sync", {
    enabled: state.runtimeTraceEnabled,
  });
  await Promise.all([
    state.lsClient.request("setRuntimeTraceEnabled", {
      enabled: state.runtimeTraceEnabled,
    }),
    state.preciseAnalysisClient.request("setRuntimeTraceEnabled", {
      enabled: state.runtimeTraceEnabled,
    }),
  ]);
}

type WorkerClientsForPreprocessCacheDebugSync = {
  lsClient: ShaderViewerV2LsClient;
  preciseAnalysisClient: ShaderViewerV2LsClient;
  disablePersistedPreprocessCacheEnabled: boolean;
};

export async function syncPreprocessSnapshotCacheDebugModeToWorkers(
  state: WorkerClientsForPreprocessCacheDebugSync,
  options: {
    verifyPersistedPreciseSnapshots: boolean;
  },
): Promise<void> {
  traceRuntime("bootstrap", "worker-preprocess-cache-debug-sync", {
    verifyPersistedPreciseSnapshots: options.verifyPersistedPreciseSnapshots,
    disablePersistedPreciseSnapshots: state.disablePersistedPreprocessCacheEnabled,
  });
  await Promise.all([
    state.lsClient.request("setPreprocessSnapshotCacheDebugMode", {
      verifyPersistedPreciseSnapshots: options.verifyPersistedPreciseSnapshots,
      disablePersistedPreciseSnapshots: state.disablePersistedPreprocessCacheEnabled,
    }),
    state.preciseAnalysisClient.request("setPreprocessSnapshotCacheDebugMode", {
      verifyPersistedPreciseSnapshots: options.verifyPersistedPreciseSnapshots,
      disablePersistedPreciseSnapshots: state.disablePersistedPreprocessCacheEnabled,
    }),
  ]);
}
