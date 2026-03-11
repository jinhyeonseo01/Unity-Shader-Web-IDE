import { DEFAULT_UNITY_LANGUAGE_CATALOG } from "../src/scripts/shader-viewer-v2/language/catalog";
import type { LSAnyRequest, LSNotification, LSPrecisePreprocessSnapshotPayload, LSRequestMap } from "../src/scripts/shader-viewer-v2/ls/protocol";
import { createDiagnosticsController } from "../src/scripts/shader-viewer-v2/worker/diagnostics-controller";
import { createDocumentStoreController } from "../src/scripts/shader-viewer-v2/worker/document-store-controller";
import { IndexStore } from "../src/scripts/shader-viewer-v2/worker/index-store";
import { createLsWorkerRouter } from "../src/scripts/shader-viewer-v2/worker/ls-worker-router";
import {
  hashPrecisePreprocessSource,
  resolvePrecisePreprocessState,
} from "../src/scripts/shader-viewer-v2/worker/preprocess/precise-preprocess-runtime";
import { serializePrecisePreprocessSnapshot } from "../src/scripts/shader-viewer-v2/worker/preprocess/persisted-cache-serialization";
import type { ProjectIndexConfig } from "../src/scripts/shader-viewer-v2/worker/types";

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) {
    throw new Error(message);
  }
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

type TestHarness = {
  store: IndexStore;
  notifications: LSNotification[];
  scheduledTasks: Array<() => void>;
  router: ReturnType<typeof createLsWorkerRouter>;
  flushScheduled: () => void;
  clearNotifications: () => void;
};

function createHarness(params?: {
  providers?: Parameters<typeof createLsWorkerRouter>[0]["providers"];
}): TestHarness {
  const store = new IndexStore();
  const notifications: LSNotification[] = [];
  const scheduledTasks: Array<() => void> = [];
  const diagnostics = createDiagnosticsController(store, {
    postMessage(notification) {
      notifications.push(notification);
    },
    scheduleDrain(task) {
      scheduledTasks.push(task);
    },
  });
  const documents = createDocumentStoreController(store, {
    postMessage(notification) {
      notifications.push(notification);
    },
  });
  const router = createLsWorkerRouter({
    store,
    diagnostics,
    documents,
    postMessage(message) {
      if ("type" in message) {
        notifications.push(message);
      }
    },
    providers: params?.providers,
  });

  return {
    store,
    notifications,
    scheduledTasks,
    router,
    flushScheduled() {
      while (scheduledTasks.length > 0) {
        const task = scheduledTasks.shift();
        task?.();
      }
    },
    clearNotifications() {
      notifications.length = 0;
    },
  };
}

async function send<M extends keyof LSRequestMap>(
  router: ReturnType<typeof createLsWorkerRouter>,
  id: number,
  method: M,
  payload: LSRequestMap[M]["payload"],
): Promise<void> {
  await router.handleRequest({
    id,
    method,
    payload,
  } as Extract<LSAnyRequest, { method: M }>);
}

async function testOpenUpdateImmediateAndDependentQueued(): Promise<void> {
  const childFileId = "Tests/Shared.hlsl";
  const parentFileId = "Tests/Parent.hlsl";
  const childSource = "float SharedValue() { return 1; }\n";
  const parentSource = [
    "#include \"Shared.hlsl\"",
    "float4 Main() : SV_Target {",
    "  return SharedValue();",
    "}",
  ].join("\n");
  const harness = createHarness();

  await send(harness.router, 1, "configureProject", createConfig({
    files: [
      { fileId: parentFileId, language: "hlsl", lineCount: parentSource.split("\n").length },
      { fileId: childFileId, language: "hlsl", lineCount: childSource.split("\n").length },
    ],
    includeGraph: [createIncludeEdge(parentFileId, childFileId)],
  }));
  await send(harness.router, 2, "openDocument", {
    fileId: parentFileId,
    language: "hlsl",
    source: parentSource,
    version: 1,
  });
  await send(harness.router, 3, "openDocument", {
    fileId: childFileId,
    language: "hlsl",
    source: childSource,
    version: 1,
  });
  harness.flushScheduled();

  harness.clearNotifications();
  harness.scheduledTasks.length = 0;

  await send(harness.router, 4, "updateDocument", {
    fileId: childFileId,
    language: "hlsl",
    source: "float SharedValue() { return 2; }\n",
    version: 2,
  });

  const immediateFileIds = harness.notifications
    .filter((item) => item.type === "publishDiagnostics")
    .map((item) => item.payload.fileId);
  assert(immediateFileIds.includes(childFileId), "changed file diagnostics should publish immediately");
  assert(!immediateFileIds.includes(parentFileId), "dependent file diagnostics should stay queued before drain");
  assert(harness.scheduledTasks.length > 0, "dependent open files should schedule queued diagnostics refresh");

  harness.flushScheduled();
  const allFileIds = harness.notifications
    .filter((item) => item.type === "publishDiagnostics")
    .map((item) => item.payload.fileId);
  assert(allFileIds.includes(parentFileId), "dependent open files should publish diagnostics after queued drain");
}

async function testProjectInvalidationRequestsQueueReparse(): Promise<void> {
  const fileId = "Tests/ProjectWide.hlsl";
  const source = [
    "#if defined(FEATURE_FLAG)",
    "float projectWide = 1;",
    "#else",
    "float projectWide = 0;",
    "#endif",
  ].join("\n");
  const harness = createHarness();

  await send(harness.router, 1, "configureProject", createConfig({
    files: [{ fileId, language: "hlsl", lineCount: source.split("\n").length }],
  }));
  await send(harness.router, 2, "openDocument", {
    fileId,
    language: "hlsl",
    source,
    version: 1,
  });

  const reparseRequests: Array<{
    method: "configureProject" | "setIncludeGraph" | "setExternalMacros" | "setHighlightAnalysisMode";
    payload: LSRequestMap["configureProject"]["payload"] | LSRequestMap["setIncludeGraph"]["payload"] | LSRequestMap["setExternalMacros"]["payload"] | LSRequestMap["setHighlightAnalysisMode"]["payload"];
  }> = [
    {
      method: "configureProject",
      payload: createConfig({
        files: [{ fileId, language: "hlsl", lineCount: source.split("\n").length }],
      }),
    },
    {
      method: "setIncludeGraph",
      payload: { includeGraph: [] },
    },
    {
      method: "setExternalMacros",
      payload: { enabledMacros: ["FEATURE_FLAG"] },
    },
    {
      method: "setHighlightAnalysisMode",
      payload: { preciseBranchTracking: true },
    },
  ];

  let nextId = 10;
  for (const request of reparseRequests) {
    harness.clearNotifications();
    harness.scheduledTasks.length = 0;
    await send(harness.router, nextId, request.method as never, request.payload as never);
    nextId += 1;
    assert(harness.scheduledTasks.length > 0, `${request.method} should queue project diagnostics refresh`);
    assert(
      harness.notifications.every((item) => item.type !== "publishDiagnostics"),
      `${request.method} should defer project-wide diagnostics publishing to the queue`,
    );
    harness.flushScheduled();
    const publishNotifications = harness.notifications.filter((item) => item.type === "publishDiagnostics");
    assert(publishNotifications.some((item) => item.payload.fileId === fileId), `${request.method} should republish diagnostics after drain`);
  }
}

async function testInteractiveSnapshotMaterializesBeforeProvider(): Promise<void> {
  const fileId = "Tests/Snapshot.hlsl";
  let providerObservedSource = "";
  const harness = createHarness({
    providers: {
      async provideHover(store, providerFileId) {
        providerObservedSource = store.getDocument(providerFileId)?.source || "";
        return null;
      },
    },
  });

  await send(harness.router, 1, "configureProject", createConfig({
    files: [{ fileId, language: "hlsl", lineCount: 1 }],
  }));
  await send(harness.router, 2, "openDocument", {
    fileId,
    language: "hlsl",
    source: "float snapshotValue = 1;",
    version: 1,
  });

  await send(harness.router, 3, "getHover", {
    fileId,
    position: { line: 1, col: 7 },
    documentSnapshot: {
      source: "float snapshotValue = 2;",
      version: 2,
    },
  });

  assert(providerObservedSource.includes("= 2;"), "interactive providers must see the materialized documentSnapshot source");
}

async function buildPrecisePayload(store: IndexStore, fileId: string, analysisKey: string): Promise<LSPrecisePreprocessSnapshotPayload> {
  const doc = store.getDocument(fileId);
  assert(doc, `missing document for precise snapshot payload: ${fileId}`);
  const preprocess = await resolvePrecisePreprocessState({
    store,
    fileId: doc.fileId,
    source: doc.source,
    includeGraph: store.getConfig().includeGraph,
    reachableSourceFingerprintCache: new Map<string, string>(),
  });
  return {
    fileId: doc.fileId,
    version: doc.version,
    analysisKey,
    sourceHash: hashPrecisePreprocessSource(doc.source),
    snapshot: serializePrecisePreprocessSnapshot(preprocess),
  };
}

async function testApplyPreciseSnapshotGateAndRepublish(): Promise<void> {
  const fileId = "Tests/Precise.hlsl";
  const source = [
    "#if defined(FEATURE_FLAG)",
    "float preciseValue = 1;",
    "#else",
    "float preciseValue = 0;",
    "#endif",
  ].join("\n");
  const harness = createHarness();

  await send(harness.router, 1, "configureProject", createConfig({
    files: [{ fileId, language: "hlsl", lineCount: source.split("\n").length }],
  }));
  await send(harness.router, 2, "setExternalMacros", { enabledMacros: ["FEATURE_FLAG"] });
  harness.flushScheduled();
  await send(harness.router, 3, "openDocument", {
    fileId,
    language: "hlsl",
    source,
    version: 3,
  });

  const validPayload = await buildPrecisePayload(harness.store, fileId, "analysis:valid");
  const mismatchedPayload = {
    ...validPayload,
    sourceHash: `${validPayload.sourceHash}:stale`,
  };

  harness.clearNotifications();
  await send(harness.router, 4, "applyPrecisePreprocessSnapshot", mismatchedPayload);
  assert(
    harness.notifications.every((item) => item.type !== "publishDiagnostics"),
    "mismatched precise snapshots must not republish diagnostics",
  );

  harness.clearNotifications();
  await send(harness.router, 5, "applyPrecisePreprocessSnapshot", validPayload);
  assert(
    harness.notifications.some((item) => item.type === "publishDiagnostics" && item.payload.fileId === fileId),
    "matching precise snapshots must republish diagnostics for the live document",
  );
}

async function testCloseDocumentClearsQueuedResidue(): Promise<void> {
  const childFileId = "Tests/QueuedShared.hlsl";
  const parentFileId = "Tests/QueuedParent.hlsl";
  const childSource = "float QueueValue() { return 1; }\n";
  const parentSource = [
    "#include \"QueuedShared.hlsl\"",
    "float4 Main() : SV_Target {",
    "  return QueueValue();",
    "}",
  ].join("\n");
  const harness = createHarness();

  await send(harness.router, 1, "configureProject", createConfig({
    files: [
      { fileId: parentFileId, language: "hlsl", lineCount: parentSource.split("\n").length },
      { fileId: childFileId, language: "hlsl", lineCount: childSource.split("\n").length },
    ],
    includeGraph: [createIncludeEdge(parentFileId, childFileId)],
  }));
  await send(harness.router, 2, "openDocument", {
    fileId: parentFileId,
    language: "hlsl",
    source: parentSource,
    version: 1,
  });
  await send(harness.router, 3, "openDocument", {
    fileId: childFileId,
    language: "hlsl",
    source: childSource,
    version: 1,
  });
  harness.flushScheduled();

  harness.clearNotifications();
  harness.scheduledTasks.length = 0;

  await send(harness.router, 4, "updateDocument", {
    fileId: childFileId,
    language: "hlsl",
    source: "float QueueValue() { return 4; }\n",
    version: 2,
  });
  await send(harness.router, 5, "closeDocument", {
    fileId: parentFileId,
  });
  harness.clearNotifications();
  harness.flushScheduled();

  assert(
    harness.notifications.every((item) => item.type !== "publishDiagnostics" || item.payload.fileId !== parentFileId),
    "closing a queued document must clear stale diagnostics publishes",
  );
}

async function main(): Promise<void> {
  await testOpenUpdateImmediateAndDependentQueued();
  await testProjectInvalidationRequestsQueueReparse();
  await testInteractiveSnapshotMaterializesBeforeProvider();
  await testApplyPreciseSnapshotGateAndRepublish();
  await testCloseDocumentClearsQueuedResidue();
  process.stdout.write("[check-ls-worker] ok scenarios=5\n");
}

void main().catch((error) => {
  process.stderr.write(`[check-ls-worker] error: ${String(error?.stack ?? error)}\n`);
  process.exitCode = 1;
});
