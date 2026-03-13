import { DEFAULT_UNITY_LANGUAGE_CATALOG } from "../../src/scripts/shader-viewer-v2/language/catalog";
import type {
  LSAnyRequest,
  LSCancelRequest,
  LSErrorResponse,
  LSNotification,
  LSRequestMap,
  LSResponse,
} from "../../src/scripts/shader-viewer-v2/ls/protocol";
import {
  createHighlightAnalysisProgressReporter,
  flushHighlightAnalysisProgress,
  toPreciseProgressReporter,
  trackHighlightAnalysisVisit,
} from "../../src/scripts/shader-viewer-v2/worker/highlight-analysis-progress";
import { IndexStore } from "../../src/scripts/shader-viewer-v2/worker/index-store";
import { hashPrecisePreprocessSource } from "../../src/scripts/shader-viewer-v2/worker/preprocess/precise-preprocess-runtime";
import type { ProjectIndexConfig } from "../../src/scripts/shader-viewer-v2/worker/types";
import {
  normalizeWorkerDocumentSource,
  resolveWorkerDocumentLanguage,
  resolveWorkerIncludeGraph,
  shouldIgnoreIncomingDocument,
} from "../../src/scripts/shader-viewer-v2/worker/worker-document-shared";

type WorkerOutgoing = LSResponse | LSErrorResponse | LSNotification;
type WorkerIncoming = LSAnyRequest | LSCancelRequest;

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) {
    throw new Error(message);
  }
}

function isWorkerResponse(
  message: WorkerOutgoing,
  id: number,
): message is LSResponse | LSErrorResponse {
  return "id" in message && message.id === id;
}

function createConfig(params: {
  files: Array<{ fileId: string; language: "hlsl" | "shaderlab"; lineCount: number }>;
  includeGraph?: ProjectIndexConfig["includeGraph"];
}): ProjectIndexConfig {
  return {
    schemaVersion: "4.0",
    catalog: DEFAULT_UNITY_LANGUAGE_CATALOG,
    files: params.files,
    domains: {
      macro: { symbols: [], references: [] },
      include: { symbols: [], references: [] },
      type: { symbols: [], references: [] },
      value: { symbols: [], references: [] },
    },
    types: [],
    bindings: [],
    includeGraph: [...(params.includeGraph || [])],
  };
}

function createIncludeEdge(
  sourceFileId: string,
  target: string,
): ProjectIndexConfig["includeGraph"][number] {
  return {
    sourceFileId,
    literal: target.split("/").pop() || target,
    target,
    kind: "include",
    languageContext: "hlsl",
    range: {
      start: { line: 1, col: 1 },
      end: { line: 1, col: 24 },
    },
  };
}

type WorkerHarness = {
  clearMessages: () => void;
  getMessages: () => WorkerOutgoing[];
  send: <M extends keyof LSRequestMap>(
    id: number,
    method: M,
    payload: LSRequestMap[M]["payload"],
  ) => Promise<LSRequestMap[M]["result"]>;
};

async function createPreciseWorkerHarness(): Promise<WorkerHarness> {
  const messages: WorkerOutgoing[] = [];
  let onMessage: ((event: MessageEvent<WorkerIncoming>) => void) | null = null;
  const workerScope = {
    postMessage(message: WorkerOutgoing) {
      messages.push(message);
    },
    addEventListener(type: string, listener: EventListenerOrEventListenerObject) {
      if (type === "message" && typeof listener === "function") {
        onMessage = listener as (event: MessageEvent<WorkerIncoming>) => void;
      }
    },
  } as DedicatedWorkerGlobalScope;
  Reflect.set(globalThis as object, "self", workerScope);

  await import("../../src/scripts/shader-viewer-v2/worker/precise-analysis-worker");
  assert(onMessage, "precise-analysis-worker must register a message listener");

  async function waitForResponse(id: number, startIndex: number): Promise<LSResponse["result"]> {
    for (let attempt = 0; attempt < 80; attempt += 1) {
      const response = messages.slice(startIndex).find((message) => isWorkerResponse(message, id)) || null;
      if (response) {
        if (!response.ok) {
          throw new Error(response.error);
        }
        return response.result;
      }
      await new Promise((resolve) => setTimeout(resolve, 0));
    }
    throw new Error(`timed out waiting for precise worker response ${id}`);
  }

  return {
    clearMessages() {
      messages.length = 0;
    },
    getMessages() {
      return [...messages];
    },
    async send<M extends keyof LSRequestMap>(
      id: number,
      method: M,
      payload: LSRequestMap[M]["payload"],
    ): Promise<LSRequestMap[M]["result"]> {
      const startIndex = messages.length;
      onMessage?.({ data: { id, method, payload } } as MessageEvent<WorkerIncoming>);
      return await waitForResponse(id, startIndex) as LSRequestMap[M]["result"];
    },
  };
}

function testSharedProgressHelpers(): void {
  const notifications: LSNotification[] = [];
  const reporter = createHighlightAnalysisProgressReporter(" progress-token ");
  assert(reporter, "progress helper must create a reporter for non-empty tokens");
  assert(reporter.progressToken === "progress-token", "progress helper must trim tokens");

  trackHighlightAnalysisVisit(
    (notification) => {
      notifications.push(notification);
    },
    reporter,
    2,
  );
  const preciseReporter = toPreciseProgressReporter(
    (notification) => {
      notifications.push(notification);
    },
    reporter,
  );
  preciseReporter?.resetCompositeVisitTracking();
  preciseReporter?.trackCompositeVisit(3);
  flushHighlightAnalysisProgress(
    (notification) => {
      notifications.push(notification);
    },
    reporter,
  );

  const progressPayloads = notifications
    .filter((notification) => notification.type === "highlightAnalysisProgress")
    .map((notification) => notification.payload.recursiveVisitCount);
  assert(progressPayloads.length >= 2, "progress helper must publish throttled updates plus a final flush");
  assert(progressPayloads.every((count, index, array) => index === 0 || count >= array[index - 1]), "progress counts must stay monotonic");
  assert(progressPayloads.at(-1) === reporter.recursiveVisitCount, "progress flush must publish the final cumulative count");
}

function testSharedDocumentHelpers(): void {
  const store = new IndexStore();
  const fileId = "Tests/SharedDocument.hlsl";
  const includeGraph = [createIncludeEdge(fileId, "Tests/Dep.hlsl")];
  assert(normalizeWorkerDocumentSource("a\r\nb\r\n") === "a\nb\n", "worker document helper must normalize CRLF");
  assert(resolveWorkerIncludeGraph(store).length === 0, "worker include graph helper must stay empty before project config");

  store.configure(createConfig({
    files: [{ fileId, language: "shaderlab", lineCount: 1 }],
    includeGraph,
  }));
  assert(resolveWorkerIncludeGraph(store).length === 1, "worker include graph helper must read configured edges");
  assert(
    resolveWorkerDocumentLanguage({
      store,
      fileId,
    }) === "shaderlab",
    "worker language helper must resolve configured language",
  );
  assert(
    resolveWorkerDocumentLanguage({
      store,
      fileId,
      currentLanguage: "hlsl",
    }) === "hlsl",
    "worker language helper must prefer live/current language",
  );
  assert(shouldIgnoreIncomingDocument(4, 3), "worker version gate must ignore older incoming documents");
  assert(!shouldIgnoreIncomingDocument(4, 4), "worker version gate must not ignore equal versions");
}

async function testStaleVersionIgnoreAndSnapshotMaterialization(harness: WorkerHarness): Promise<void> {
  const fileId = "Tests/PreciseWorker-Stale.hlsl";
  await harness.send(1, "configureProject", createConfig({
    files: [{ fileId, language: "hlsl", lineCount: 1 }],
  }));
  await harness.send(2, "openDocument", {
    fileId,
    language: "hlsl",
    source: "float staleValue = 2;\n",
    version: 2,
  });
  await harness.send(3, "updateDocument", {
    fileId,
    language: "hlsl",
    source: "float staleValue = 1;\n",
    version: 1,
  });
  const staleResult = await harness.send(4, "computePrecisePreprocessSnapshot", {
    fileId,
    analysisKey: "stale-check",
  });
  assert(staleResult.version === 2, "precise worker must ignore stale incoming document versions");
  assert(
    staleResult.sourceHash === hashPrecisePreprocessSource("float staleValue = 2;\n"),
    "precise worker must preserve the newer open document after stale updates",
  );

  const snapshotResult = await harness.send(5, "computePrecisePreprocessSnapshot", {
    fileId,
    analysisKey: "snapshot-check",
    documentSnapshot: {
      source: "float staleValue = 3;\r\n",
      version: 3,
    },
  });
  assert(snapshotResult.version === 3, "precise worker must materialize documentSnapshot versions before compute");
  assert(
    snapshotResult.sourceHash === hashPrecisePreprocessSource("float staleValue = 3;\n"),
    "precise worker must normalize documentSnapshot source before hashing and compute",
  );
}

async function testProgressAndControlPlaneRequests(harness: WorkerHarness): Promise<void> {
  const rootFileId = "Tests/PreciseWorker-Root.hlsl";
  const childFileId = "Tests/PreciseWorker-Child.hlsl";
  const grandChildFileId = "Tests/PreciseWorker-GrandChild.hlsl";
  const rootSource = [
    "#include \"PreciseWorker-Child.hlsl\"",
    "float4 Main() : SV_Target { return SharedValue(); }",
  ].join("\n");
  const childSource = [
    "#include \"PreciseWorker-GrandChild.hlsl\"",
    "float SharedValue() {",
    "  return SharedLeaf();",
    "}",
  ].join("\n");
  const grandChildSource = "float SharedLeaf() { return 1; }\n";

  await harness.send(10, "configureProject", createConfig({
    files: [
      { fileId: rootFileId, language: "hlsl", lineCount: rootSource.split("\n").length },
      { fileId: childFileId, language: "hlsl", lineCount: childSource.split("\n").length },
      { fileId: grandChildFileId, language: "hlsl", lineCount: grandChildSource.split("\n").length },
    ],
    includeGraph: [
      createIncludeEdge(rootFileId, childFileId),
      createIncludeEdge(childFileId, grandChildFileId),
    ],
  }));
  await harness.send(11, "openDocument", {
    fileId: grandChildFileId,
    language: "hlsl",
    source: grandChildSource,
    version: 1,
  });
  await harness.send(12, "openDocument", {
    fileId: childFileId,
    language: "hlsl",
    source: childSource,
    version: 1,
  });
  await harness.send(13, "openDocument", {
    fileId: rootFileId,
    language: "hlsl",
    source: rootSource,
    version: 1,
  });
  await harness.send(14, "setIncludeGraph", {
    includeGraph: [
      createIncludeEdge(rootFileId, childFileId),
      createIncludeEdge(childFileId, grandChildFileId),
    ],
  });
  await harness.send(15, "setPreprocessSnapshotCacheDebugMode", {
    verifyPersistedPreciseSnapshots: true,
  });
  await harness.send(16, "setHighlightAnalysisMode", {
    preciseBranchTracking: true,
  });
  await harness.send(17, "clearHighlightAnalysisCaches", {});

  harness.clearMessages();
  const result = await harness.send(18, "computePrecisePreprocessSnapshot", {
    fileId: rootFileId,
    analysisKey: "progress-check",
    progressToken: "precise-progress-token",
  });
  assert(result.fileId === rootFileId, "precise worker must still compute precise preprocess snapshots after control-plane requests");
  const progressNotifications = harness.getMessages().filter((message): message is Extract<LSNotification, { type: "highlightAnalysisProgress" }> =>
    "type" in message && message.type === "highlightAnalysisProgress");
  assert(progressNotifications.length > 0, "precise worker must publish highlightAnalysisProgress notifications");
  assert(
    progressNotifications.every((message) => message.payload.progressToken === "precise-progress-token"),
    "precise worker progress notifications must keep the requested token",
  );
  assert(
    progressNotifications.at(-1)?.payload.recursiveVisitCount && progressNotifications.at(-1)!.payload.recursiveVisitCount > 0,
    "precise worker progress notifications must report positive recursive visit counts on included files",
  );
}

async function main(): Promise<void> {
  testSharedProgressHelpers();
  testSharedDocumentHelpers();
  const harness = await createPreciseWorkerHarness();
  await testStaleVersionIgnoreAndSnapshotMaterialization(harness);
  await testProgressAndControlPlaneRequests(harness);
  process.stdout.write("[check-precise-worker] ok scenarios=4\n");
}

void main().catch((error) => {
  process.stderr.write(`[check-precise-worker] error: ${String(error?.stack ?? error)}\n`);
  process.exitCode = 1;
});
