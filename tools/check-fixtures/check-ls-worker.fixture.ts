import { DEFAULT_UNITY_LANGUAGE_CATALOG } from "../../src/scripts/shader-viewer-v2/language/catalog";
import type {
  LSAnyRequest,
  LSErrorResponse,
  LSNotification,
  LSPrecisePreprocessSnapshotPayload,
  LSRequestMap,
  LSResponse,
} from "../../src/scripts/shader-viewer-v2/ls/protocol";
import type { ViewerV2AnalysisContextOverlay, ViewerV2Symbol } from "../../src/scripts/shader-viewer-v2/types";
import {
  inferBinaryExpressionResultType,
  inferConditionalExpressionResultType,
  typeDistance,
} from "../../src/scripts/shader-viewer-v2/worker/semantic/implicit-cast-heuristics";
import { createDiagnosticsController } from "../../src/scripts/shader-viewer-v2/worker/diagnostics-controller";
import { createDocumentStoreController } from "../../src/scripts/shader-viewer-v2/worker/document-store-controller";
import { IndexStore } from "../../src/scripts/shader-viewer-v2/worker/index-store";
import { createLsWorkerRouter } from "../../src/scripts/shader-viewer-v2/worker/ls-worker-router";
import {
  hashPrecisePreprocessSource,
  resolvePrecisePreprocessState,
} from "../../src/scripts/shader-viewer-v2/worker/preprocess/precise-preprocess-runtime";
import { provideDefinitions } from "../../src/scripts/shader-viewer-v2/worker/providers/definition";
import { provideHover } from "../../src/scripts/shader-viewer-v2/worker/providers/hover";
import { provideReferences } from "../../src/scripts/shader-viewer-v2/worker/providers/references";
import { provideSignatureHelp } from "../../src/scripts/shader-viewer-v2/worker/providers/signature";
import { serializePrecisePreprocessSnapshot } from "../../src/scripts/shader-viewer-v2/worker/preprocess/persisted-cache-serialization";
import type { ProjectIndexConfig } from "../../src/scripts/shader-viewer-v2/worker/types";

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

function createFunctionSymbol(params: {
  fileId: string;
  line: number;
  name: string;
  signature: string;
  signatureHash?: string;
  detail?: string;
}): ViewerV2Symbol {
  return {
    symbolId: `sym:${params.fileId}:${params.line}:${params.name}`,
    symbolKey: `function:${params.fileId}:${params.name}:${params.signature}`,
    fileId: params.fileId,
    kind: "function",
    name: params.name,
    signature: params.signature,
    detail: params.detail || "Light",
    range: {
      start: { line: params.line, col: 1 },
      end: { line: params.line, col: Math.max(2, params.name.length + 1) },
    },
    scopeId: `scope:function:${params.fileId}:${params.line}:${params.name}`,
    signatureHash: params.signatureHash || null,
    sourceKind: "generated",
  };
}

function createSymbol(params: {
  fileId: string;
  line: number;
  name: string;
  kind: ViewerV2Symbol["kind"];
  detail?: string;
  containerSymbolId?: string | null;
}): ViewerV2Symbol {
  return {
    symbolId: `sym:${params.fileId}:${params.line}:${params.name}:${params.kind}`,
    symbolKey: `${params.kind}:${params.fileId}:${params.name}:${params.line}`,
    fileId: params.fileId,
    kind: params.kind,
    name: params.name,
    range: {
      start: { line: params.line, col: 1 },
      end: { line: params.line, col: Math.max(2, params.name.length + 1) },
    },
    detail: params.detail || "",
    containerSymbolId: params.containerSymbolId || null,
    sourceKind: "generated",
  };
}

type TestHarness = {
  store: IndexStore;
  notifications: LSNotification[];
  responses: Array<LSResponse<any> | LSErrorResponse>;
  scheduledTasks: Array<() => void>;
  router: ReturnType<typeof createLsWorkerRouter>;
  flushScheduled: () => void;
  clearNotifications: () => void;
  clearResponses: () => void;
};

function createHarness(params?: {
  providers?: Parameters<typeof createLsWorkerRouter>[0]["providers"];
}): TestHarness {
  const store = new IndexStore();
  const notifications: LSNotification[] = [];
  const responses: Array<LSResponse<any> | LSErrorResponse> = [];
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
        return;
      }
      responses.push(message);
    },
    providers: params?.providers,
  });

  return {
    store,
    notifications,
    responses,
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
    clearResponses() {
      responses.length = 0;
    },
  };
}

function isPublishDiagnosticsNotification(
  notification: LSNotification,
): notification is Extract<LSNotification, { type: "publishDiagnostics" }> {
  return notification.type === "publishDiagnostics";
}

function getPublishDiagnosticsNotifications(
  notifications: LSNotification[],
): Array<Extract<LSNotification, { type: "publishDiagnostics" }>> {
  const out: Array<Extract<LSNotification, { type: "publishDiagnostics" }>> = [];
  for (const notification of notifications) {
    if (isPublishDiagnosticsNotification(notification)) {
      out.push(notification);
    }
  }
  return out;
}

function toMutableOverlay(overlay: ViewerV2AnalysisContextOverlay): ViewerV2AnalysisContextOverlay {
  return JSON.parse(JSON.stringify(overlay)) as ViewerV2AnalysisContextOverlay;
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

function getOkResponse<M extends keyof LSRequestMap>(
  harness: TestHarness,
  id: number,
): LSRequestMap[M]["result"] {
  const response = [...harness.responses].reverse().find((item) => item.id === id) || null;
  assert(response, `missing response for request ${id}`);
  assert(response.ok, `request ${id} failed: ${(response as LSErrorResponse).error}`);
  return (response as LSResponse<M>).result;
}

function getColumnAfterFragment(source: string, line: number, fragment: string): number {
  const lineText = source.split("\n")[line - 1] || "";
  const offset = lineText.indexOf(fragment);
  assert(offset >= 0, `missing fragment on line ${line}: ${fragment}`);
  return offset + fragment.length + 1;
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
    const publishNotifications = getPublishDiagnosticsNotifications(harness.notifications);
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

async function testInteractiveRouterEnvelopesAndMeta(): Promise<void> {
  const fileId = "Tests/InteractiveMeta.hlsl";
  const observedOptions: Record<string, unknown[]> = {
    hover: [],
    completions: [],
    definitions: [],
    references: [],
    signature: [],
  };
  const harness = createHarness({
    providers: {
      async provideHover(_store, _providerFileId, _position, _control, options) {
        observedOptions.hover.push(options || null);
        return {
          range: {
            start: { line: 1, col: 1 },
            end: { line: 1, col: 6 },
          },
          markdown: ["hover-body"],
        };
      },
      async provideCompletions(_store, _providerFileId, _position, _control, options) {
        observedOptions.completions.push(options || null);
        return [{ label: "SelectFeature", kind: "function", detail: "detail" }];
      },
      async provideDefinitions(_store, _providerFileId, _position, _control, options) {
        observedOptions.definitions.push(options || null);
        return [];
      },
      async provideReferences(_store, _providerFileId, _position, _control, options) {
        observedOptions.references.push(options || null);
        return [{
          fileId,
          range: {
            start: { line: 1, col: 1 },
            end: { line: 1, col: 6 },
          },
        }];
      },
      async provideSignatureHelp(_store, _providerFileId, _position, _control, options) {
        observedOptions.signature.push(options || null);
        return {
          signatures: [{
            label: "SelectFeature(float value)",
            documentation: "sig-doc",
            parameters: [{ label: "value" }],
          }],
          activeSignature: 0,
          activeParameter: 0,
        };
      },
    },
  });

  await send(harness.router, 1, "configureProject", createConfig({
    files: [{ fileId, language: "hlsl", lineCount: 1 }],
  }));
  await send(harness.router, 2, "openDocument", {
    fileId,
    language: "hlsl",
    source: "float value = 1;",
    version: 1,
  });

  harness.clearResponses();

  await send(harness.router, 3, "getHover", {
    fileId,
    position: { line: 1, col: 3 },
    interactiveAccuracy: {
      analysisRoute: "fast",
      isFallback: true,
      fallbackReason: "error",
      analysisOverlay: {
        extraReachableFileIds: ["Tests/Overlay.hlsl"],
        extraMacros: ["FEATURE_ON"],
      },
    },
  });
  const hoverResponse = getOkResponse<"getHover">(harness, 3);
  assert(hoverResponse.hover?.markdown[0] === "hover-body", "hover envelope should preserve provider data");
  assert(hoverResponse.meta.analysisRoute === "fast" && hoverResponse.meta.isFallback && hoverResponse.meta.fallbackReason === "error", "hover envelope should carry fallback meta");
  assert(
    ((observedOptions.hover[0] as { analysisOverlay?: { extraMacros?: string[] } | null } | null)?.analysisOverlay?.extraMacros || [])[0] === "FEATURE_ON",
    "hover provider should receive analysis overlay options",
  );

  await send(harness.router, 4, "getCompletions", {
    fileId,
    position: { line: 1, col: 3 },
    interactiveAccuracy: {
      analysisRoute: "fast",
      isFallback: true,
      fallbackReason: "not-ready",
    },
  });
  const completionResponse = getOkResponse<"getCompletions">(harness, 4);
  assert(completionResponse.items.length === 1, "completion envelope should wrap provider items");
  assert(completionResponse.meta.fallbackReason === "not-ready", "completion envelope should carry fallback reason");

  await send(harness.router, 5, "getDefinitions", {
    fileId,
    position: { line: 1, col: 3 },
    interactiveAccuracy: {
      analysisRoute: "fast",
      isFallback: false,
    },
  });
  const definitionResponse = getOkResponse<"getDefinitions">(harness, 5);
  assert(Array.isArray(definitionResponse.locations), "definition envelope should wrap locations");
  assert(definitionResponse.meta.analysisRoute === "fast" && !definitionResponse.meta.isFallback, "definition envelope should carry intentional fast-route meta");

  await send(harness.router, 6, "getReferences", {
    fileId,
    position: { line: 1, col: 3 },
    interactiveAccuracy: {
      analysisRoute: "fast",
      isFallback: false,
    },
  });
  const referencesResponse = getOkResponse<"getReferences">(harness, 6);
  assert(referencesResponse.locations.length === 1, "references envelope should wrap provider locations");
  assert(referencesResponse.meta.analysisRoute === "fast" && !referencesResponse.meta.isFallback, "references envelope should carry intentional fast-route meta");

  await send(harness.router, 7, "getSignatureHelp", {
    fileId,
    position: { line: 1, col: 3 },
    interactiveAccuracy: {
      analysisRoute: "precise",
      isFallback: false,
    },
  });
  const signatureResponse = getOkResponse<"getSignatureHelp">(harness, 7);
  assert(signatureResponse.help?.signatures.length === 1, "signature envelope should wrap provider help");
  assert(signatureResponse.meta.analysisRoute === "precise" && !signatureResponse.meta.isFallback, "signature envelope should preserve precise-route meta");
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
    getPublishDiagnosticsNotifications(harness.notifications).some((item) => item.payload.fileId === fileId),
    "matching precise snapshots must republish diagnostics for the live document",
  );
}

async function testInteractiveOverlayDefinitionResolution(): Promise<void> {
  const rootFileId = "Tests/OverlayRoot.hlsl";
  const includeFileId = "Tests/OverlayFeature.hlsl";
  const rootSource = [
    "#include \"OverlayFeature.hlsl\"",
    "float Test() {",
    "  return SelectFeature(1.0);",
    "}",
  ].join("\n");
  const includeSource = [
    "#if defined(FEATURE_ON)",
    "float SelectFeature(float value) { return value; }",
    "#endif",
  ].join("\n");
  const harness = createHarness();

  await send(harness.router, 1, "configureProject", createConfig({
    files: [
      { fileId: rootFileId, language: "hlsl", lineCount: rootSource.split("\n").length },
      { fileId: includeFileId, language: "hlsl", lineCount: includeSource.split("\n").length },
    ],
    includeGraph: [createIncludeEdge(rootFileId, includeFileId)],
  }));
  await send(harness.router, 2, "openDocument", {
    fileId: rootFileId,
    language: "hlsl",
    source: rootSource,
    version: 1,
  });
  await send(harness.router, 3, "openDocument", {
    fileId: includeFileId,
    language: "hlsl",
    source: includeSource,
    version: 1,
  });

  const includeDoc = harness.store.getDocument(includeFileId);
  assert(includeDoc, "overlay include document should be open");
  const overlayPreprocess = await resolvePrecisePreprocessState({
    store: harness.store,
    fileId: includeFileId,
    source: includeSource,
    includeGraph: harness.store.getConfig().includeGraph,
    reachableSourceFingerprintCache: new Map<string, string>(),
    extraMacros: ["FEATURE_ON"],
  });
  await send(harness.router, 4, "applyPrecisePreprocessSnapshot", {
    fileId: includeFileId,
    version: includeDoc.version,
    analysisKey: "overlay:feature",
    sourceHash: hashPrecisePreprocessSource(includeSource),
    snapshot: serializePrecisePreprocessSnapshot(overlayPreprocess),
  });

  const callLine = 3;
  const callCol = (rootSource.split("\n")[callLine - 1] || "").indexOf("SelectFeature") + 2;

  harness.clearResponses();
  await send(harness.router, 5, "getDefinitions", {
    fileId: rootFileId,
    position: { line: callLine, col: callCol },
    interactiveAccuracy: {
      analysisRoute: "precise",
      isFallback: false,
    },
  });
  const noOverlayResponse = getOkResponse<"getDefinitions">(harness, 5);
  assert(noOverlayResponse.locations.length === 0, "definition lookup without overlay should not see unopened reachable include symbols");

  await send(harness.router, 6, "getDefinitions", {
    fileId: rootFileId,
    position: { line: callLine, col: callCol },
    interactiveAccuracy: {
      analysisRoute: "precise",
      isFallback: false,
      analysisOverlay: {
        extraReachableFileIds: [includeFileId],
        extraMacros: ["FEATURE_ON"],
      },
    },
  });
  const overlayResponse = getOkResponse<"getDefinitions">(harness, 6);
  assert(overlayResponse.meta.analysisRoute === "precise" && !overlayResponse.meta.isFallback, "overlay-backed definition lookup should keep precise-route meta");
  assert(overlayResponse.locations.length > 0, "definition lookup with overlay should resolve reachable include symbols");
  assert(
    overlayResponse.locations[0]?.fileId === includeFileId && overlayResponse.locations[0]?.range.start.line === 2,
    "definition lookup with overlay should target the precise macro-active include symbol",
  );
}

async function testHoverResolvesCallOverloadInsteadOfZeroArgFallback(): Promise<void> {
  const lightingFileId = "Tests/Lighting.hlsl";
  const realtimeLightsFileId = "Tests/RealtimeLights.hlsl";
  const source = [
    "#include \"RealtimeLights.hlsl\"",
    "void Test() {",
    "  Light mainLight = GetMainLight(inputData, shadowMask, aoFactor);",
    "}",
  ].join("\n");
  const harness = createHarness();
  const zeroArgSymbol = createFunctionSymbol({
    fileId: realtimeLightsFileId,
    line: 81,
    name: "GetMainLight",
    signature: "Light GetMainLight()",
    signatureHash: "sig:GetMainLight:0",
  });
  const threeArgSymbol = createFunctionSymbol({
    fileId: realtimeLightsFileId,
    line: 122,
    name: "GetMainLight",
    signature: "Light GetMainLight(InputData inputData, half4 shadowMask, AmbientOcclusionFactor aoFactor)",
    signatureHash: "sig:GetMainLight:3",
  });
  const config = createConfig({
    files: [
      { fileId: lightingFileId, language: "hlsl", lineCount: source.split("\n").length },
      { fileId: realtimeLightsFileId, language: "hlsl", lineCount: 130 },
    ],
    includeGraph: [createIncludeEdge(lightingFileId, realtimeLightsFileId)],
  });
  config.domains.value.symbols = [
    zeroArgSymbol,
    threeArgSymbol,
  ];
  config.domains.value.references = [
    {
      refId: "ref:GetMainLight:0",
      symbolId: zeroArgSymbol.symbolId,
      fileId: "Tests/RealtimeLightsRefs.hlsl",
      name: "GetMainLight",
      range: {
        start: { line: 20, col: 3 },
        end: { line: 20, col: 15 },
      },
      refKind: "call",
      accessMode: "call",
      resolvedSymbolId: zeroArgSymbol.symbolId,
      resolvedOverloadKey: zeroArgSymbol.signatureHash,
    },
    {
      refId: "ref:GetMainLight:3",
      symbolId: threeArgSymbol.symbolId,
      fileId: "Tests/RealtimeLightsRefs.hlsl",
      name: "GetMainLight",
      range: {
        start: { line: 30, col: 3 },
        end: { line: 30, col: 15 },
      },
      refKind: "call",
      accessMode: "call",
      resolvedSymbolId: threeArgSymbol.symbolId,
      resolvedOverloadKey: threeArgSymbol.signatureHash,
    },
  ];

  await send(harness.router, 1, "configureProject", config);
  await send(harness.router, 2, "openDocument", {
    fileId: lightingFileId,
    language: "hlsl",
    source,
    version: 1,
  });

  const callLine = 3;
  const hoverCol = (source.split("\n")[callLine - 1] || "").indexOf("GetMainLight") + 2;
  const hover = await provideHover(harness.store, lightingFileId, { line: callLine, col: hoverCol });
  const markdown = hover?.markdown.join("\n") || "";

  assert(
    markdown.includes("Light GetMainLight(InputData inputData, half4 shadowMask, AmbientOcclusionFactor aoFactor)"),
    "hover on a completed call should prefer the matching overload instead of the zero-argument fallback",
  );

  const definitions = await provideDefinitions(harness.store, lightingFileId, { line: callLine, col: hoverCol });
  assert(definitions.length > 0, "definition provider should resolve a location for the matching overload");
  assert(
    definitions[0].fileId === realtimeLightsFileId && definitions[0].range.start.line === 122,
    "definition on a completed call should prefer the matching overload location",
  );

  const references = await provideReferences(harness.store, lightingFileId, { line: callLine, col: hoverCol });
  assert(references.length > 0, "references provider should resolve overload-matched references");
  assert(
    references.some((item) => item.fileId === "Tests/RealtimeLightsRefs.hlsl" && item.range.start.line === 30),
    "references on a completed call should include references for the matching overload",
  );
  assert(
    !references.some((item) => item.fileId === "Tests/RealtimeLightsRefs.hlsl" && item.range.start.line === 20),
    "references on a completed call should not fall back to the zero-argument overload references",
  );
}

async function testDefaultParameterCallResolvesAcrossInteractiveFeatures(): Promise<void> {
  const callFileId = "Tests/TransformObjectToWorldNormalCall.hlsl";
  const overloadFileId = "Tests/TransformObjectToWorldNormalLib.hlsl";
  const signature = "float3 TransformObjectToWorldNormal(float3 normalOS, bool doNormalize = true)";
  const wrongSignature = "float3 TransformObjectToWorldNormal(int3 normalOS)";
  const source = [
    "#include \"TransformObjectToWorldNormalLib.hlsl\"",
    "float3 Example(float3 normalOS) {",
    "  return TransformObjectToWorldNormal(normalOS);",
    "}",
  ].join("\n");
  const harness = createHarness();
  const config = createConfig({
    files: [
      { fileId: callFileId, language: "hlsl", lineCount: source.split("\n").length },
      { fileId: overloadFileId, language: "hlsl", lineCount: 90 },
    ],
    includeGraph: [createIncludeEdge(callFileId, overloadFileId)],
  });
  const wrongOverload = createFunctionSymbol({
    fileId: overloadFileId,
    line: 16,
    name: "TransformObjectToWorldNormal",
    signature: wrongSignature,
    signatureHash: "sig:TransformObjectToWorldNormal:wrong-int3",
    detail: "float3",
  });
  const correctOverload = createFunctionSymbol({
    fileId: overloadFileId,
    line: 48,
    name: "TransformObjectToWorldNormal",
    signature,
    signatureHash: "sig:TransformObjectToWorldNormal:defaulted-float3",
    detail: "float3",
  });
  config.domains.value.symbols = [
    wrongOverload,
    correctOverload,
  ];
  config.domains.value.references = [
    {
      refId: "ref:TransformObjectToWorldNormal:wrong",
      symbolId: wrongOverload.symbolId,
      fileId: "Tests/TransformObjectToWorldNormalRefs.hlsl",
      name: "TransformObjectToWorldNormal",
      range: {
        start: { line: 8, col: 3 },
        end: { line: 8, col: 31 },
      },
      refKind: "call",
      accessMode: "call",
      resolvedSymbolId: wrongOverload.symbolId,
      resolvedOverloadKey: wrongOverload.signatureHash,
    },
    {
      refId: "ref:TransformObjectToWorldNormal:correct",
      symbolId: correctOverload.symbolId,
      fileId: "Tests/TransformObjectToWorldNormalRefs.hlsl",
      name: "TransformObjectToWorldNormal",
      range: {
        start: { line: 18, col: 3 },
        end: { line: 18, col: 31 },
      },
      refKind: "call",
      accessMode: "call",
      resolvedSymbolId: correctOverload.symbolId,
      resolvedOverloadKey: correctOverload.signatureHash,
    },
  ];

  await send(harness.router, 1, "configureProject", config);
  await send(harness.router, 2, "openDocument", {
    fileId: callFileId,
    language: "hlsl",
    source,
    version: 1,
  });

  const callLine = 3;
  const callNameCol = (source.split("\n")[callLine - 1] || "").indexOf("TransformObjectToWorldNormal") + 2;
  const hover = await provideHover(harness.store, callFileId, { line: callLine, col: callNameCol });
  const markdown = hover?.markdown.join("\n") || "";
  assert(
    markdown.includes(signature),
    "hover should prefer the defaulted float3 overload on a one-argument call",
  );

  const definitions = await provideDefinitions(harness.store, callFileId, { line: callLine, col: callNameCol });
  assert(definitions.length > 0, "definition provider should resolve the defaulted overload location");
  assert(
    definitions[0]?.fileId === overloadFileId && definitions[0]?.range.start.line === 48,
    "definition should resolve to the defaulted float3 overload instead of the exact but mismatched int3 overload",
  );

  const references = await provideReferences(harness.store, callFileId, { line: callLine, col: callNameCol });
  assert(references.length > 0, "references provider should resolve overload-specific references for the defaulted overload");
  assert(
    references.some((item) => item.fileId === "Tests/TransformObjectToWorldNormalRefs.hlsl" && item.range.start.line === 18),
    "references should include the matched defaulted overload reference",
  );
  assert(
    !references.some((item) => item.fileId === "Tests/TransformObjectToWorldNormalRefs.hlsl" && item.range.start.line === 8),
    "references should exclude the wrong exact-arity overload reference",
  );

  const signatureHelpCol = (source.split("\n")[callLine - 1] || "").indexOf("normalOS") + "normalOS".length + 1;
  const signatureHelp = await provideSignatureHelp(harness.store, callFileId, {
    line: callLine,
    col: signatureHelpCol,
  });
  assert(signatureHelp, "signature help should resolve inside the default-parameter call");
  assert(signatureHelp.activeSignature === 0, "signature help should rank the defaulted overload first");
  assert(signatureHelp.activeParameter === 0, "signature help should keep the first argument active for the one-argument call");
  assert(signatureHelp.signatures[0]?.label === signature, "signature help should preserve the default initializer text in the winning signature label");

  const diagnostics = getPublishDiagnosticsNotifications(harness.notifications)
    .filter((item) => item.payload.fileId === callFileId)
    .flatMap((item) => item.payload.diagnostics);
  assert(
    !diagnostics.some((item) => item.code === "SEMANTIC_ARG_COUNT_MISMATCH"),
    "defaulted one-argument call should not emit an argument-count mismatch diagnostic",
  );
}

function testImplicitCastHeuristicsModule(): void {
  assert(
    typeDistance("float3", "half3") < typeDistance("half3", "float3"),
    "widening numeric vector conversion should be cheaper than narrowing",
  );
  assert(
    inferBinaryExpressionResultType("half3", "float3", "+") === "float3",
    "binary numeric promotion should widen half3 + float3 to float3",
  );
  assert(
    inferBinaryExpressionResultType("float", "half3", "*") === "float3",
    "scalar-vector arithmetic should splat the scalar shape and keep the wider numeric base",
  );
  assert(
    typeDistance("float3", "float") < typeDistance("float3", "float2"),
    "scalar-to-vector broadcast should be cheaper than unsupported vector-width mismatch",
  );
  assert(
    inferConditionalExpressionResultType("half4", "float4") === "float4",
    "conditional numeric promotion should keep the wider branch type",
  );
}

async function testDefinitionPrefersTypedOverloadWithImplicitPromotion(): Promise<void> {
  const callFileId = "Tests/TypedOverloads.hlsl";
  const overloadFileId = "Tests/TypedOverloadsLib.hlsl";
  const source = [
    "#include \"TypedOverloadsLib.hlsl\"",
    "half3 halfColor = half3(1, 1, 1);",
    "float3 floatColor = float3(1, 1, 1);",
    "void Test() {",
    "  float exactMatch = SelectScalar(half(1));",
    "  float promotedMatch = SelectVector(halfColor + floatColor);",
    "}",
  ].join("\n");
  const harness = createHarness();
  const config = createConfig({
    files: [
      { fileId: callFileId, language: "hlsl", lineCount: source.split("\n").length },
      { fileId: overloadFileId, language: "hlsl", lineCount: 80 },
    ],
    includeGraph: [createIncludeEdge(callFileId, overloadFileId)],
  });
  config.domains.value.symbols = [
    createFunctionSymbol({
      fileId: overloadFileId,
      line: 10,
      name: "SelectScalar",
      signature: "float SelectScalar(in half value)",
      signatureHash: "sig:SelectScalar:half",
    }),
    createFunctionSymbol({
      fileId: overloadFileId,
      line: 20,
      name: "SelectScalar",
      signature: "float SelectScalar(in float value)",
      signatureHash: "sig:SelectScalar:float",
    }),
    createFunctionSymbol({
      fileId: overloadFileId,
      line: 30,
      name: "SelectVector",
      signature: "float SelectVector(const half3 value)",
      signatureHash: "sig:SelectVector:half3",
    }),
    createFunctionSymbol({
      fileId: overloadFileId,
      line: 40,
      name: "SelectVector",
      signature: "float SelectVector(const float3 value)",
      signatureHash: "sig:SelectVector:float3",
    }),
    createFunctionSymbol({
      fileId: overloadFileId,
      line: 50,
      name: "SelectBroadcast",
      signature: "float SelectBroadcast(const float3 value)",
      signatureHash: "sig:SelectBroadcast:float3",
    }),
    createFunctionSymbol({
      fileId: overloadFileId,
      line: 60,
      name: "SelectBroadcast",
      signature: "float SelectBroadcast(const int3 value)",
      signatureHash: "sig:SelectBroadcast:int3",
    }),
  ];

  await send(harness.router, 1, "configureProject", config);
  await send(harness.router, 2, "openDocument", {
    fileId: callFileId,
    language: "hlsl",
    source,
    version: 1,
  });

  const exactLine = 5;
  const exactCol = (source.split("\n")[exactLine - 1] || "").indexOf("SelectScalar") + 2;
  const exactDefinitions = await provideDefinitions(harness.store, callFileId, { line: exactLine, col: exactCol });
  assert(
    exactDefinitions[0]?.fileId === overloadFileId && exactDefinitions[0]?.range.start.line === 10,
    "typed overload matching should prefer the exact half constructor overload",
  );

  const promotedLine = 6;
  const promotedCol = (source.split("\n")[promotedLine - 1] || "").indexOf("SelectVector") + 2;
  const promotedDefinitions = await provideDefinitions(harness.store, callFileId, { line: promotedLine, col: promotedCol });
  assert(
    promotedDefinitions[0]?.fileId === overloadFileId && promotedDefinitions[0]?.range.start.line === 40,
    "typed overload matching should promote half3 + float3 to the float3 overload",
  );

  const broadcastSource = [
    "#include \"TypedOverloadsLib.hlsl\"",
    "void TestBroadcast() {",
    "  float broadcastMatch = SelectBroadcast(half(1));",
    "}",
  ].join("\n");
  await send(harness.router, 3, "updateDocument", {
    fileId: callFileId,
    language: "hlsl",
    source: broadcastSource,
    version: 2,
  });
  const broadcastLine = 3;
  const broadcastCol = (broadcastSource.split("\n")[broadcastLine - 1] || "").indexOf("SelectBroadcast") + 2;
  const broadcastDefinitions = await provideDefinitions(harness.store, callFileId, { line: broadcastLine, col: broadcastCol });
  assert(
    broadcastDefinitions[0]?.fileId === overloadFileId && broadcastDefinitions[0]?.range.start.line === 50,
    "typed overload matching should allow scalar-to-vector broadcast before locality fallback",
  );
}

async function assertLightingPhysicallyBasedOverloadMatch(params: {
  harness: TestHarness;
  callFileId: string;
  overloadFileId: string;
  signature: string;
  callLine: number;
  callNameCol: number;
  signatureLine: number;
  wrongReferenceLine: number;
  correctReferenceLine: number;
  signatureHelpLine: number;
  signatureHelpCol: number;
}): Promise<void> {
  const hover = await provideHover(params.harness.store, params.callFileId, {
    line: params.callLine,
    col: params.callNameCol,
  });
  const markdown = hover?.markdown.join("\n") || "";
  assert(
    markdown.includes(params.signature),
    `hover should prefer the BRDFData overload at line ${params.signatureLine}`,
  );

  const definitions = await provideDefinitions(params.harness.store, params.callFileId, {
    line: params.callLine,
    col: params.callNameCol,
  });
  assert(definitions.length > 0, "definition provider should resolve the LightingPhysicallyBased overload");
  assert(
    definitions[0]?.fileId === params.overloadFileId && definitions[0]?.range.start.line === params.signatureLine,
    `definition should resolve the BRDFData overload at line ${params.signatureLine}`,
  );

  const references = await provideReferences(params.harness.store, params.callFileId, {
    line: params.callLine,
    col: params.callNameCol,
  });
  assert(references.length > 0, "references provider should resolve overload-specific references");
  assert(
    references.some((item) => item.fileId === "Tests/LightingPhysicallyBasedRefs.hlsl" && item.range.start.line === params.correctReferenceLine),
    `references should include the matched overload ref at line ${params.correctReferenceLine}`,
  );
  assert(
    !references.some((item) => item.fileId === "Tests/LightingPhysicallyBasedRefs.hlsl" && item.range.start.line === params.wrongReferenceLine),
    `references should exclude the wrong overload ref at line ${params.wrongReferenceLine}`,
  );

  const signatureHelp = await provideSignatureHelp(params.harness.store, params.callFileId, {
    line: params.signatureHelpLine,
    col: params.signatureHelpCol,
  });
  assert(signatureHelp, "signature help should resolve inside the LightingPhysicallyBased call");
  assert(signatureHelp.activeSignature === 0, "signature help should keep the matched overload first");
  assert(signatureHelp.activeParameter === 6, "signature help should keep the bool argument as active parameter");
  assert(signatureHelp.signatures[0]?.label === params.signature, "signature help should rank the BRDFData overload first");
}

async function testLightingPhysicallyBasedOverloadRegression(): Promise<void> {
  const callFileId = "Tests/LightingForwarder.hlsl";
  const overloadFileId = "Tests/LightingPhysicallyBasedLib.hlsl";
  const signature = "half3 LightingPhysicallyBased(BRDFData brdfData, BRDFData brdfDataClearCoat, Light light, half3 normalWS, half3 viewDirectionWS, half clearCoatMask, bool specularHighlightsOff)";
  const wrongSignature = "half3 LightingPhysicallyBased(BRDFData brdfData, half3 normalWS, half3 viewDirectionWS, float roughness, half3 specular, half3 lightColor, bool specularHighlightsOff)";
  const source = [
    "#include \"LightingPhysicallyBasedLib.hlsl\"",
    "struct BRDFData { half value; };",
    "struct Light { half3 color; };",
    "half3 ForwardLighting(",
    "  BRDFData brdfData,",
    "  BRDFData brdfDataClearCoat,",
    "  Light mainLight,",
    "  half3 normalWS,",
    "  half3 viewDirectionWS,",
    "  half clearCoatMask,",
    "  bool specularHighlightsOff",
    ") {",
    "  return LightingPhysicallyBased(brdfData, brdfDataClearCoat, mainLight, normalWS, viewDirectionWS, clearCoatMask, specularHighlightsOff);",
    "}",
    "",
    "half3 ForwardLightingMultiline(",
    "  BRDFData brdfData,",
    "  BRDFData brdfDataClearCoat,",
    "  Light mainLight,",
    "  half3 normalWS,",
    "  half3 viewDirectionWS,",
    "  half clearCoatMask,",
    "  bool specularHighlightsOff",
    ") {",
    "  return LightingPhysicallyBased(",
    "    brdfData,",
    "    brdfDataClearCoat,",
    "    mainLight,",
    "    normalWS,",
    "    viewDirectionWS,",
    "    clearCoatMask,",
    "    specularHighlightsOff",
    "  );",
    "}",
  ].join("\n");
  const harness = createHarness();
  const config = createConfig({
    files: [
      { fileId: callFileId, language: "hlsl", lineCount: source.split("\n").length },
      { fileId: overloadFileId, language: "hlsl", lineCount: 180 },
    ],
    includeGraph: [createIncludeEdge(callFileId, overloadFileId)],
  });
  const wrongOverload = createFunctionSymbol({
    fileId: overloadFileId,
    line: 18,
    name: "LightingPhysicallyBased",
    signature: wrongSignature,
    signatureHash: "sig:LightingPhysicallyBased:wrong",
    detail: "half3",
  });
  const correctOverload = createFunctionSymbol({
    fileId: overloadFileId,
    line: 140,
    name: "LightingPhysicallyBased",
    signature,
    signatureHash: "sig:LightingPhysicallyBased:correct",
    detail: "half3",
  });
  config.domains.value.symbols = [
    wrongOverload,
    correctOverload,
  ];
  config.domains.value.references = [
    {
      refId: "ref:LightingPhysicallyBased:wrong",
      symbolId: wrongOverload.symbolId,
      fileId: "Tests/LightingPhysicallyBasedRefs.hlsl",
      name: "LightingPhysicallyBased",
      range: {
        start: { line: 12, col: 3 },
        end: { line: 12, col: 28 },
      },
      refKind: "call",
      accessMode: "call",
      resolvedSymbolId: wrongOverload.symbolId,
      resolvedOverloadKey: wrongOverload.signatureHash,
    },
    {
      refId: "ref:LightingPhysicallyBased:correct",
      symbolId: correctOverload.symbolId,
      fileId: "Tests/LightingPhysicallyBasedRefs.hlsl",
      name: "LightingPhysicallyBased",
      range: {
        start: { line: 34, col: 3 },
        end: { line: 34, col: 28 },
      },
      refKind: "call",
      accessMode: "call",
      resolvedSymbolId: correctOverload.symbolId,
      resolvedOverloadKey: correctOverload.signatureHash,
    },
  ];

  await send(harness.router, 1, "configureProject", config);
  await send(harness.router, 2, "openDocument", {
    fileId: callFileId,
    language: "hlsl",
    source,
    version: 1,
  });

  const singleLine = 13;
  const singleCallCol = (source.split("\n")[singleLine - 1] || "").indexOf("LightingPhysicallyBased") + 2;
  const singleSignatureHelpCol = (source.split("\n")[singleLine - 1] || "").indexOf("specularHighlightsOff") + 4;
  await assertLightingPhysicallyBasedOverloadMatch({
    harness,
    callFileId,
    overloadFileId,
    signature,
    callLine: singleLine,
    callNameCol: singleCallCol,
    signatureLine: 140,
    wrongReferenceLine: 12,
    correctReferenceLine: 34,
    signatureHelpLine: singleLine,
    signatureHelpCol: singleSignatureHelpCol,
  });

  const multilineCallLine = 25;
  const multilineCallCol = (source.split("\n")[multilineCallLine - 1] || "").indexOf("LightingPhysicallyBased") + 2;
  const multilineSignatureHelpLine = 32;
  const multilineSignatureHelpCol = (source.split("\n")[multilineSignatureHelpLine - 1] || "").indexOf("specularHighlightsOff") + 4;
  await assertLightingPhysicallyBasedOverloadMatch({
    harness,
    callFileId,
    overloadFileId,
    signature,
    callLine: multilineCallLine,
    callNameCol: multilineCallCol,
    signatureLine: 140,
    wrongReferenceLine: 12,
    correctReferenceLine: 34,
    signatureHelpLine: multilineSignatureHelpLine,
    signatureHelpCol: multilineSignatureHelpCol,
  });
}

async function testPrimaryTargetSelectionConsistency(): Promise<void> {
  const fileId = "Tests/PrimaryTargetSelection.hlsl";
  const includeFileId = "Tests/PrimaryIncluded.hlsl";
  const source = [
    "#include \"PrimaryIncluded.hlsl\"",
    "#define PRIMARY_MACRO 1",
    "struct PrimaryType { float value; };",
    "void TestPrimaryTargetSelection() {",
    "  PrimaryType typedValue;",
    "#if defined(PRIMARY_MACRO)",
    "  typedValue = typedValue;",
    "#endif",
    "}",
  ].join("\n");
  const harness = createHarness();
  const config = createConfig({
    files: [
      { fileId, language: "hlsl", lineCount: source.split("\n").length },
      { fileId: includeFileId, language: "hlsl", lineCount: 1 },
    ],
    includeGraph: [createIncludeEdge(fileId, includeFileId)],
  });
  const macroSymbol = createSymbol({
    fileId,
    line: 2,
    name: "PRIMARY_MACRO",
    kind: "macro",
  });
  const typeSymbol = createSymbol({
    fileId,
    line: 3,
    name: "PrimaryType",
    kind: "struct",
    detail: "struct",
  });
  config.domains.macro.symbols = [macroSymbol];
  config.domains.type.symbols = [typeSymbol];

  await send(harness.router, 1, "configureProject", config);
  await send(harness.router, 2, "openDocument", {
    fileId,
    language: "hlsl",
    source,
    version: 1,
  });

  const includeLine = 1;
  const includeCol = (source.split("\n")[includeLine - 1] || "").indexOf("PrimaryIncluded") + 2;
  const includeDefinitions = await provideDefinitions(harness.store, fileId, { line: includeLine, col: includeCol });
  assert(
    includeDefinitions[0]?.fileId === includeFileId,
    "definition should resolve include literals through the shared primary target path",
  );
  const includeReferences = await provideReferences(harness.store, fileId, { line: includeLine, col: includeCol });
  assert(
    includeReferences.length === 0,
    "references should ignore include-target primary selections",
  );

  const typeLine = 5;
  const typeCol = (source.split("\n")[typeLine - 1] || "").indexOf("PrimaryType") + 2;
  const typeHover = await provideHover(harness.store, fileId, { line: typeLine, col: typeCol });
  const typeHoverMarkdown = typeHover?.markdown.join("\n") || "";
  assert(
    typeHoverMarkdown.includes("PrimaryType")
      && (typeHoverMarkdown.includes("struct PrimaryType") || typeHoverMarkdown.includes("Struct PrimaryType")),
    "hover should prefer the struct symbol in type position through the shared primary target path",
  );
  const typeDefinitions = await provideDefinitions(harness.store, fileId, { line: typeLine, col: typeCol });
  assert(
    typeDefinitions[0]?.fileId === fileId && typeDefinitions[0]?.range.start.line === 3,
    "definition should resolve the same struct symbol selected by hover in type position",
  );

  const directiveLine = 6;
  const directiveCol = (source.split("\n")[directiveLine - 1] || "").indexOf("PRIMARY_MACRO") + 2;
  const directiveHover = await provideHover(harness.store, fileId, { line: directiveLine, col: directiveCol });
  assert(
    (directiveHover?.markdown.join("\n") || "").includes("#define PRIMARY_MACRO"),
    "hover should prefer the macro symbol in directive position through the shared primary target path",
  );
  const directiveDefinitions = await provideDefinitions(harness.store, fileId, { line: directiveLine, col: directiveCol });
  assert(
    directiveDefinitions[0]?.fileId === fileId && directiveDefinitions[0]?.range.start.line === 2,
    "definition should resolve the same macro symbol selected by hover in directive position",
  );
}

async function testAnnotationSlotAndAnnotatedSymbolCompletions(): Promise<void> {
  const fileId = "Tests/AnnotatedCompletions.hlsl";
  const baseSource = [
    "struct StarterVaryings {",
    "  float4 positionCS : SV_POSITION;",
    "  float2 uv : TEXCOORD0;",
    "  half fogFactor : TEXCOORD4;",
    "};",
    "cbuffer StarterMaterial {",
    "  float4 tint : packoffset(c0);",
    "};",
    "Texture2D _BaseMap : register(t0);",
    "StarterVaryings BuildStarterVaryings(float2 inputUv : TEXCOORD1) {",
    "  StarterVaryings output;",
    "  return output;",
    "}",
    "float4 TestTint() : SV_Target {",
    "  return tint;",
    "}",
  ].join("\n");
  const semanticSnapshot = baseSource.replace("SV_POSITION", "SV_POS");
  const packoffsetSnapshot = baseSource.replace("packoffset(c0)", "pack");
  const registerSnapshot = baseSource.replace("register(t0)", "reg");
  const memberSnapshot = baseSource.replace("  return output;", "  return output.;");
  const cbufferSnapshot = baseSource.replace("  return tint;", "  return ti;");
  const harness = createHarness();

  await send(harness.router, 1, "configureProject", createConfig({
    files: [{ fileId, language: "hlsl", lineCount: baseSource.split("\n").length }],
  }));
  await send(harness.router, 2, "openDocument", {
    fileId,
    language: "hlsl",
    source: baseSource,
    version: 1,
  });

  await send(harness.router, 3, "getCompletions", {
    fileId,
    position: { line: 2, col: getColumnAfterFragment(semanticSnapshot, 2, "SV_POS") },
    documentSnapshot: {
      source: semanticSnapshot,
      version: 2,
    },
  });
  const semanticResponse = getOkResponse<"getCompletions">(harness, 3);
  assert(
    semanticResponse.items.some((item) => item.label === "SV_POSITION" || item.label === "SV_Position"),
    "semantic-slot completion should include the SV_POSITION semantic inside annotated struct fields",
  );
  assert(
    !semanticResponse.items.some((item) => item.label === "packoffset(...)" || item.label === "register(...)"),
    "struct semantic slots should stay focused on semantic candidates instead of cbuffer/resource helpers",
  );

  await send(harness.router, 4, "getCompletions", {
    fileId,
    position: { line: 7, col: getColumnAfterFragment(packoffsetSnapshot, 7, "pack") },
    documentSnapshot: {
      source: packoffsetSnapshot,
      version: 3,
    },
  });
  const packoffsetResponse = getOkResponse<"getCompletions">(harness, 4);
  assert(
    packoffsetResponse.items.some((item) => item.label === "packoffset(...)"),
    "annotation-slot completion should include packoffset(...) inside cbuffer fields",
  );
  assert(
    !packoffsetResponse.items.some((item) => item.label === "SV_POSITION" || item.label === "SV_Position" || item.label === "register(...)"),
    "cbuffer field annotation slots should stay focused on packoffset(...) instead of mixing semantic/register candidates",
  );

  await send(harness.router, 5, "getCompletions", {
    fileId,
    position: { line: 9, col: getColumnAfterFragment(registerSnapshot, 9, "reg") },
    documentSnapshot: {
      source: registerSnapshot,
      version: 4,
    },
  });
  const registerResponse = getOkResponse<"getCompletions">(harness, 5);
  assert(
    registerResponse.items.some((item) => item.label === "register(...)"),
    "resource/cbuffer declaration annotation slots should include register(...)",
  );
  assert(
    !registerResponse.items.some((item) => item.label === "SV_POSITION" || item.label === "SV_Position" || item.label === "packoffset(...)"),
    "resource/cbuffer declaration annotation slots should stay focused on register(...) instead of mixing semantic/packoffset candidates",
  );

  await send(harness.router, 6, "getCompletions", {
    fileId,
    position: { line: 12, col: getColumnAfterFragment(memberSnapshot, 12, "output.") },
    documentSnapshot: {
      source: memberSnapshot,
      version: 5,
    },
  });
  const memberResponse = getOkResponse<"getCompletions">(harness, 6);
  assert(
    memberResponse.items.map((item) => item.label).join(",") === "positionCS,uv,fogFactor",
    "annotated struct fields should participate in member completion in source order",
  );

  await send(harness.router, 7, "getCompletions", {
    fileId,
    position: { line: 15, col: getColumnAfterFragment(cbufferSnapshot, 15, "ti") },
    documentSnapshot: {
      source: cbufferSnapshot,
      version: 6,
    },
  });
  const cbufferResponse = getOkResponse<"getCompletions">(harness, 7);
  assert(
    cbufferResponse.items.some((item) => item.label === "tint"),
    "annotated cbuffer fields should remain available in value completion",
  );
}

async function testDeclarationHoverAndDefinitionPreferSelfSymbol(): Promise<void> {
  const fileId = "Tests/DeclarationHoverSelf.hlsl";
  const source = [
    "float SharedName(float value) { return value; }",
    "struct SharedName {",
    "  float value;",
    "};",
    "float SharedBlock(float value) { return value; }",
    "cbuffer SharedBlock {",
    "  float4 tint;",
    "};",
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

  const structLine = 2;
  const structCol = (source.split("\n")[structLine - 1] || "").indexOf("SharedName") + 2;
  const structHover = await provideHover(harness.store, fileId, { line: structLine, col: structCol });
  const structMarkdown = structHover?.markdown.join("\n") || "";
  assert(
    structMarkdown.includes("Struct SharedName"),
    "hover on a struct declaration name should prefer the declaration symbol itself",
  );
  assert(
    !structMarkdown.includes("float SharedName("),
    "hover on a struct declaration name should not fall through to a same-name function",
  );
  const structDefinitions = await provideDefinitions(harness.store, fileId, { line: structLine, col: structCol });
  assert(
    structDefinitions[0]?.fileId === fileId && structDefinitions[0]?.range.start.line === structLine,
    "definition on a struct declaration name should resolve to the declaration itself",
  );

  const cbufferLine = 6;
  const cbufferCol = (source.split("\n")[cbufferLine - 1] || "").indexOf("SharedBlock") + 2;
  const cbufferHover = await provideHover(harness.store, fileId, { line: cbufferLine, col: cbufferCol });
  const cbufferMarkdown = cbufferHover?.markdown.join("\n") || "";
  assert(
    cbufferMarkdown.includes("Constant buffer SharedBlock"),
    "hover on a cbuffer declaration name should prefer the declaration symbol itself",
  );
  assert(
    !cbufferMarkdown.includes("float SharedBlock("),
    "hover on a cbuffer declaration name should not fall through to a same-name function",
  );
  const cbufferDefinitions = await provideDefinitions(harness.store, fileId, { line: cbufferLine, col: cbufferCol });
  assert(
    cbufferDefinitions[0]?.fileId === fileId && cbufferDefinitions[0]?.range.start.line === cbufferLine,
    "definition on a cbuffer declaration name should resolve to the declaration itself",
  );
}

async function testBridgeAncestorPrefixVisibility(): Promise<void> {
  const hostFileId = "Tests/BridgeHost.shader";
  const litInputFileId = "Tests/LitInput.hlsl";
  const coreFileId = "Tests/Core.hlsl";
  const inputFileId = "Tests/Input.hlsl";
  const instancingFileId = "Tests/UnityInstancing.hlsl";
  const ownerFileId = "Tests/SpaceTransforms.hlsl";
  const ownerSource = [
    "float4 TestBridgeMacro() {",
    "  return UNITY_PREV_MATRIX_M;",
    "}",
  ].join("\n");
  const harness = createHarness();
  const config = createConfig({
    files: [
      { fileId: hostFileId, language: "shaderlab", lineCount: 40 },
      { fileId: litInputFileId, language: "hlsl", lineCount: 20 },
      { fileId: coreFileId, language: "hlsl", lineCount: 30 },
      { fileId: inputFileId, language: "hlsl", lineCount: 20 },
      { fileId: instancingFileId, language: "hlsl", lineCount: 20 },
      { fileId: ownerFileId, language: "hlsl", lineCount: ownerSource.split("\n").length },
    ],
    includeGraph: [
      createIncludeEdge(hostFileId, litInputFileId),
      createIncludeEdge(litInputFileId, coreFileId),
      createIncludeEdge(coreFileId, inputFileId),
      createIncludeEdge(coreFileId, instancingFileId),
      createIncludeEdge(inputFileId, ownerFileId),
    ],
  });
  const inputMacroPre = createSymbol({
    fileId: inputFileId,
    line: 2,
    name: "UNITY_PREV_MATRIX_M",
    kind: "macro",
  });
  const inputMacroPost = createSymbol({
    fileId: inputFileId,
    line: 10,
    name: "UNITY_PREV_MATRIX_M",
    kind: "macro",
  });
  const instancingMacro = createSymbol({
    fileId: instancingFileId,
    line: 4,
    name: "UNITY_PREV_MATRIX_M",
    kind: "macro",
  });
  config.domains.macro.symbols = [
    inputMacroPre,
    inputMacroPost,
    instancingMacro,
  ];
  config.domains.macro.references = [
    {
      refId: "ref:BridgeMacro:pre",
      symbolId: inputMacroPre.symbolId,
      fileId: "Tests/BridgeMacroRefs.hlsl",
      name: "UNITY_PREV_MATRIX_M",
      range: {
        start: { line: 12, col: 3 },
        end: { line: 12, col: 22 },
      },
      refKind: "read",
      accessMode: "read",
    },
    {
      refId: "ref:BridgeMacro:post",
      symbolId: inputMacroPost.symbolId,
      fileId: "Tests/BridgeMacroRefs.hlsl",
      name: "UNITY_PREV_MATRIX_M",
      range: {
        start: { line: 24, col: 3 },
        end: { line: 24, col: 22 },
      },
      refKind: "read",
      accessMode: "read",
    },
    {
      refId: "ref:BridgeMacro:instancing",
      symbolId: instancingMacro.symbolId,
      fileId: "Tests/BridgeMacroRefs.hlsl",
      name: "UNITY_PREV_MATRIX_M",
      range: {
        start: { line: 36, col: 3 },
        end: { line: 36, col: 22 },
      },
      refKind: "read",
      accessMode: "read",
    },
  ];

  await send(harness.router, 1, "configureProject", config);
  await send(harness.router, 2, "openDocument", {
    fileId: ownerFileId,
    language: "hlsl",
    source: ownerSource,
    version: 1,
  });

  const symbolLine = 2;
  const symbolCol = (ownerSource.split("\n")[symbolLine - 1] || "").indexOf("UNITY_PREV_MATRIX_M") + 2;
  const analysisOverlay = toMutableOverlay({
    hostContext: {
      mode: "host-bridge",
      ownerFileId,
      hostShaderFileId: hostFileId,
      hostProgramBlockId: "block:forward",
      hostProgramBlockIds: ["block:forward"],
      hostProgramResolution: "auto",
      includeAllHostPrograms: false,
      manualExtraFileIds: [],
      bridgeIncludeChains: [{
        blockId: "block:forward",
        edges: [
          { ancestorFileId: hostFileId, childFileId: litInputFileId, includeLine: 12 },
          { ancestorFileId: litInputFileId, childFileId: coreFileId, includeLine: 4 },
          { ancestorFileId: coreFileId, childFileId: inputFileId, includeLine: 3 },
          { ancestorFileId: inputFileId, childFileId: ownerFileId, includeLine: 6 },
        ],
      }],
    },
    extraReachableFileIds: [litInputFileId, coreFileId, inputFileId, instancingFileId],
    extraMacros: [],
  } as const as ViewerV2AnalysisContextOverlay);

  const hover = await provideHover(harness.store, ownerFileId, { line: symbolLine, col: symbolCol }, undefined, { analysisOverlay });
  assert(
    (hover?.markdown.join("\n") || "").includes("#define UNITY_PREV_MATRIX_M"),
    "hover should resolve bridge ancestor prefix-visible macros",
  );

  const definitions = await provideDefinitions(harness.store, ownerFileId, { line: symbolLine, col: symbolCol }, undefined, { analysisOverlay });
  assert(
    definitions[0]?.fileId === inputFileId && definitions[0]?.range.start.line === 2,
    "definition should prefer the Input.hlsl pre-include macro over post-include and plain reachable macros",
  );

  const references = await provideReferences(harness.store, ownerFileId, { line: symbolLine, col: symbolCol }, undefined, { analysisOverlay });
  assert(
    references.some((item) => item.fileId === "Tests/BridgeMacroRefs.hlsl" && item.range.start.line === 12),
    "references should keep the bridge ancestor macro seed",
  );
  assert(
    !references.some((item) => item.fileId === "Tests/BridgeMacroRefs.hlsl" && item.range.start.line === 24),
    "references should exclude same-name macros declared after the owner include line",
  );
  assert(
    !references.some((item) => item.fileId === "Tests/BridgeMacroRefs.hlsl" && item.range.start.line === 36),
    "references should exclude same-name plain reachable macros when a nearer bridge ancestor macro exists",
  );
  const analysisHostContext = analysisOverlay.hostContext;
  assert(analysisHostContext && analysisHostContext.mode === "host-bridge", "analysis overlay should carry host bridge context");
  const existingBridgeIncludeChains = Array.isArray(analysisHostContext.bridgeIncludeChains)
    ? [...analysisHostContext.bridgeIncludeChains]
    : [];

  const includeAllOverlay = toMutableOverlay({
    ...analysisOverlay,
    hostContext: {
      ...analysisHostContext,
      hostProgramBlockId: null,
      hostProgramBlockIds: ["block:forward", "block:shadow"],
      hostProgramResolution: "all",
      includeAllHostPrograms: true,
      bridgeIncludeChains: [
        ...existingBridgeIncludeChains,
        {
          blockId: "block:shadow",
          edges: [
            { ancestorFileId: hostFileId, childFileId: litInputFileId, includeLine: 24 },
            { ancestorFileId: litInputFileId, childFileId: coreFileId, includeLine: 4 },
            { ancestorFileId: coreFileId, childFileId: inputFileId, includeLine: 3 },
            { ancestorFileId: inputFileId, childFileId: ownerFileId, includeLine: 6 },
          ],
        },
      ],
    },
  } as ViewerV2AnalysisContextOverlay);
  const includeAllDefinitions = await provideDefinitions(
    harness.store,
    ownerFileId,
    { line: symbolLine, col: symbolCol },
    undefined,
    { analysisOverlay: includeAllOverlay },
  );
  assert(
    includeAllDefinitions[0]?.fileId === inputFileId && includeAllDefinitions[0]?.range.start.line === 2,
    "include-all host program union mode should preserve chain-visible ancestor candidates",
  );
}

async function testMemberAccessCompletionsStayMemberOnly(): Promise<void> {
  const fileId = "Tests/MemberCompletion.hlsl";
  const baseSource = [
    "struct Data {",
    "  float a;",
    "  float b;",
    "  float c;",
    "};",
    "float alphaGlobal;",
    "Data value;",
    "float4 TestMember() : SV_Target {",
    "  return value;",
    "}",
  ].join("\n");
  const memberSnapshot = baseSource.replace("  return value;", "  return value.;");
  const filteredSnapshot = baseSource.replace("  return value;", "  return value.a;");
  const harness = createHarness();

  await send(harness.router, 1, "configureProject", createConfig({
    files: [{ fileId, language: "hlsl", lineCount: baseSource.split("\n").length }],
  }));
  await send(harness.router, 2, "openDocument", {
    fileId,
    language: "hlsl",
    source: baseSource,
    version: 1,
  });

  const memberLine = 9;
  await send(harness.router, 3, "getCompletions", {
    fileId,
    position: { line: memberLine, col: getColumnAfterFragment(memberSnapshot, memberLine, "value.") },
    documentSnapshot: {
      source: memberSnapshot,
      version: 2,
    },
  });
  const memberResponse = getOkResponse<"getCompletions">(harness, 3);
  assert(
    memberResponse.items.map((item) => item.label).join(",") === "a,b,c",
    "member-access completion with empty prefix should return only struct members in source order",
  );
  assert(
    memberResponse.items.every((item) => item.kind === "field"),
    "member-access completion should classify member results as fields",
  );
  assert(
    memberResponse.items.every((item) => item.labelDetails?.description === "member"),
    "member-access completion should carry an explicit member marker",
  );
  assert(
    !memberResponse.items.some((item) => item.label === "alphaGlobal"),
    "member-access completion should not fall back to global value candidates",
  );

  await send(harness.router, 4, "getCompletions", {
    fileId,
    position: { line: memberLine, col: getColumnAfterFragment(filteredSnapshot, memberLine, "value.a") },
    documentSnapshot: {
      source: filteredSnapshot,
      version: 3,
    },
  });
  const filteredResponse = getOkResponse<"getCompletions">(harness, 4);
  assert(
    filteredResponse.items.length === 1 && filteredResponse.items[0]?.label === "a",
    "member-access completion with a typed prefix should keep only matching members",
  );
}

async function testNestedAndUnresolvedMemberAccessCompletions(): Promise<void> {
  const fileId = "Tests/NestedMemberCompletion.hlsl";
  const baseSource = [
    "struct Inner {",
    "  float nested;",
    "};",
    "struct Outer {",
    "  Inner inner;",
    "};",
    "Outer outerValue;",
    "UnknownData missingValue;",
    "float4 TestNested() : SV_Target {",
    "  return outerValue.inner;",
    "}",
    "float4 TestMissing() : SV_Target {",
    "  return missingValue;",
    "}",
  ].join("\n");
  const nestedSnapshot = baseSource.replace("  return outerValue.inner;", "  return outerValue.inner.;");
  const unresolvedSnapshot = baseSource.replace("  return missingValue;", "  return missingValue.;");
  const harness = createHarness();

  await send(harness.router, 1, "configureProject", createConfig({
    files: [{ fileId, language: "hlsl", lineCount: baseSource.split("\n").length }],
  }));
  await send(harness.router, 2, "openDocument", {
    fileId,
    language: "hlsl",
    source: baseSource,
    version: 1,
  });

  const nestedLine = 10;
  await send(harness.router, 3, "getCompletions", {
    fileId,
    position: { line: nestedLine, col: getColumnAfterFragment(nestedSnapshot, nestedLine, "outerValue.inner.") },
    documentSnapshot: {
      source: nestedSnapshot,
      version: 2,
    },
  });
  const nestedResponse = getOkResponse<"getCompletions">(harness, 3);
  assert(
    nestedResponse.items.length === 1 && nestedResponse.items[0]?.label === "nested",
    "nested member-access completion should chain-resolve and return the inner struct field only",
  );

  const unresolvedLine = 13;
  await send(harness.router, 4, "getCompletions", {
    fileId,
    position: { line: unresolvedLine, col: getColumnAfterFragment(unresolvedSnapshot, unresolvedLine, "missingValue.") },
    documentSnapshot: {
      source: unresolvedSnapshot,
      version: 3,
    },
  });
  const unresolvedResponse = getOkResponse<"getCompletions">(harness, 4);
  assert(
    unresolvedResponse.items.length === 0,
    "unresolved member-access completion should stay safely empty instead of falling back to generic completions",
  );
}

async function testEmbeddedShaderlabAnnotatedSymbolsParticipateInInteractiveFeatures(): Promise<void> {
  const fileId = "Tests/EmbeddedStarter.shader";
  const baseSource = [
    "Shader \"Tests/EmbeddedStarter\" {",
    "  SubShader {",
    "    HLSLINCLUDE",
    "    struct StarterVaryings {",
    "      float4 positionCS : SV_POSITION;",
    "      float2 uv : TEXCOORD0;",
    "      half fogFactor : TEXCOORD4;",
    "    };",
    "    cbuffer StarterMaterial {",
    "      float4 tint : packoffset(c0);",
    "    };",
    "    StarterVaryings BuildStarterVaryings(float2 inputUv : TEXCOORD1) {",
    "      StarterVaryings output;",
    "      return output;",
    "    }",
    "    float4 TestTint() : SV_Target {",
    "      return tint;",
    "    }",
    "    ENDHLSL",
    "  }",
    "}",
  ].join("\n");
  const memberSnapshot = baseSource.replace("      return output;", "      return output.;");
  const cbufferSnapshot = baseSource.replace("      return tint;", "      return ti;");
  const harness = createHarness();

  await send(harness.router, 1, "configureProject", createConfig({
    files: [{ fileId, language: "shaderlab", lineCount: baseSource.split("\n").length }],
  }));
  await send(harness.router, 2, "openDocument", {
    fileId,
    language: "shaderlab",
    source: baseSource,
    version: 1,
  });

  const memberLine = 14;
  await send(harness.router, 3, "getCompletions", {
    fileId,
    position: { line: memberLine, col: getColumnAfterFragment(memberSnapshot, memberLine, "output.") },
    documentSnapshot: {
      source: memberSnapshot,
      version: 2,
    },
  });
  const memberResponse = getOkResponse<"getCompletions">(harness, 3);
  assert(
    memberResponse.items.map((item) => item.label).join(",") === "positionCS,uv,fogFactor",
    "annotated struct fields declared inside ShaderLab HLSLINCLUDE should participate in same-file member completion",
  );

  const cbufferLine = 17;
  await send(harness.router, 4, "getCompletions", {
    fileId,
    position: { line: cbufferLine, col: getColumnAfterFragment(cbufferSnapshot, cbufferLine, "ti") },
    documentSnapshot: {
      source: cbufferSnapshot,
      version: 3,
    },
  });
  const cbufferResponse = getOkResponse<"getCompletions">(harness, 4);
  assert(
    cbufferResponse.items.some((item) => item.label === "tint"),
    "annotated cbuffer fields declared inside ShaderLab HLSLINCLUDE should remain available in same-file value completion",
  );

  const declarationLine = 4;
  const declarationCol = (baseSource.split("\n")[declarationLine - 1] || "").indexOf("StarterVaryings") + 2;
  const declarationHover = await provideHover(harness.store, fileId, { line: declarationLine, col: declarationCol });
  const declarationMarkdown = declarationHover?.markdown.join("\n") || "";
  assert(
    declarationMarkdown.includes("Struct StarterVaryings"),
    "hover on a ShaderLab embedded struct declaration should prefer the declaration symbol itself",
  );
  const declarationDefinitions = await provideDefinitions(harness.store, fileId, { line: declarationLine, col: declarationCol });
  assert(
    declarationDefinitions[0]?.fileId === fileId && declarationDefinitions[0]?.range.start.line === declarationLine,
    "definition on a ShaderLab embedded struct declaration should resolve to the declaration itself",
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
  testImplicitCastHeuristicsModule();
  await testOpenUpdateImmediateAndDependentQueued();
  await testProjectInvalidationRequestsQueueReparse();
  await testInteractiveSnapshotMaterializesBeforeProvider();
  await testInteractiveRouterEnvelopesAndMeta();
  await testApplyPreciseSnapshotGateAndRepublish();
  await testInteractiveOverlayDefinitionResolution();
  await testHoverResolvesCallOverloadInsteadOfZeroArgFallback();
  await testDefaultParameterCallResolvesAcrossInteractiveFeatures();
  await testDefinitionPrefersTypedOverloadWithImplicitPromotion();
  await testLightingPhysicallyBasedOverloadRegression();
  await testPrimaryTargetSelectionConsistency();
  await testAnnotationSlotAndAnnotatedSymbolCompletions();
  await testDeclarationHoverAndDefinitionPreferSelfSymbol();
  await testBridgeAncestorPrefixVisibility();
  await testMemberAccessCompletionsStayMemberOnly();
  await testNestedAndUnresolvedMemberAccessCompletions();
  await testEmbeddedShaderlabAnnotatedSymbolsParticipateInInteractiveFeatures();
  await testCloseDocumentClearsQueuedResidue();
  process.stdout.write("[check-ls-worker] ok scenarios=19\n");
}

void main().catch((error) => {
  process.stderr.write(`[check-ls-worker] error: ${String(error?.stack ?? error)}\n`);
  process.exitCode = 1;
});
