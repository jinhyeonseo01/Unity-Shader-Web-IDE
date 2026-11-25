import { DEFAULT_UNITY_LANGUAGE_CATALOG } from "../../src/scripts/shader-viewer-v2/language/catalog";
import {
  normalizeMacroTokenList,
  resolveHighlightPresetMacros,
} from "../../src/scripts/shader-viewer-v2/highlight-macro-controls";
import { IndexStore } from "../../src/scripts/shader-viewer-v2/worker/index-store";
import { parseDocument } from "../../src/scripts/shader-viewer-v2/worker/parse-document";
import { provideDiagnostics } from "../../src/scripts/shader-viewer-v2/worker/providers/diagnostics";
import {
  preprocessHlslSource,
  preprocessHlslSourceComposite,
  preprocessHlslSourceCompositeWithMetadata,
} from "../../src/scripts/shader-viewer-v2/worker/preprocess/hlsl-preprocessor";
import {
  buildExternalMacroFingerprint,
  buildPrecisePreprocessCacheKey,
  createPersistedPrecisePreprocessEntryMetadata,
  isPersistedPrecisePreprocessEligible,
  PRECISE_PREPROCESS_SNAPSHOT_SCHEMA_VERSION,
  shouldDebugVerifyPersistedPreciseSnapshot,
} from "../../src/scripts/shader-viewer-v2/worker/preprocess/persisted-cache-policy";
import {
  deserializePrecisePreprocessSnapshot,
  hashPersistedPrecisePreprocessSnapshot,
  serializePrecisePreprocessSnapshot,
} from "../../src/scripts/shader-viewer-v2/worker/preprocess/persisted-cache-serialization";
import { resolveSemanticTokens } from "../../src/scripts/shader-viewer-v2/worker/resolver/semantic-token-resolver";
import type { ViewerV2Symbol } from "../../src/scripts/shader-viewer-v2/types";
import type { ProjectIndexConfig, PreprocessActiveDefine, PreprocessState } from "../../src/scripts/shader-viewer-v2/worker/types";

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) {
    throw new Error(message);
  }
}

function createSource(lines: string[]): string {
  return lines.join("\n");
}

function findLineContaining(source: string, snippet: string): number {
  const lines = source.split("\n");
  for (let index = 0; index < lines.length; index += 1) {
    if (lines[index].includes(snippet)) {
      return index + 1;
    }
  }
  throw new Error(`missing snippet: ${snippet}`);
}

function expectLineState(
  preprocess: PreprocessState,
  lineNo: number,
  expected: "active" | "inactive" | "unknown",
  label: string,
): void {
  const state = preprocess.lineStates.get(lineNo);
  assert(state, `${label}: missing line state for ${lineNo}`);
  assert(state.branchState === expected, `${label}: expected line ${lineNo} to be ${expected}, got ${state.branchState}`);
}

function expectUnknownLineIsNeutral(
  preprocess: PreprocessState,
  lineNo: number,
  label: string,
): void {
  expectLineState(preprocess, lineNo, "unknown", label);
  assert(!preprocess.activeLines.has(lineNo), `${label}: unknown line ${lineNo} must not be active`);
  assert(!preprocess.inactiveLines.has(lineNo), `${label}: unknown line ${lineNo} must not be inactive`);
}

function expectDefine(preprocess: PreprocessState, name: string): PreprocessActiveDefine {
  assert(preprocess.defines.has(name), `expected preprocess.defines to contain ${name}`);
  const descriptor = preprocess.activeDefineTable.get(name);
  assert(descriptor, `expected activeDefineTable to contain ${name}`);
  return descriptor;
}

function hashString(input: string): string {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash += (hash << 1) + (hash << 4) + (hash << 7) + (hash << 8) + (hash << 24);
  }
  return `h${(hash >>> 0).toString(16)}`;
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

function createOpenDocument(params: {
  fileId: string;
  source: string;
  externalMacros: string[];
}): { store: IndexStore; doc: ReturnType<typeof parseDocument> } {
  const { fileId, source, externalMacros } = params;
  const store = new IndexStore();
  store.configure(createConfig({
    files: [{ fileId, language: "hlsl", lineCount: source.split("\n").length }],
  }));
  store.setExternalMacros(externalMacros);
  const doc = parseDocument({
    fileId,
    language: "hlsl",
    source,
    version: 1,
    externalDefines: store.getExternalMacros(),
  });
  store.setDocument(doc);
  return { store, doc };
}

function createIncludeEdge(
  sourceFileId: string,
  target: string,
  line: number,
  literal: string,
): ProjectIndexConfig["includeGraph"][number] {
  return {
    sourceFileId,
    literal,
    target,
    kind: "include",
    languageContext: "hlsl",
    range: {
      start: { line, col: 1 },
      end: { line, col: Math.max(1, literal.length + 12) },
    },
  };
}

function createTypeSymbol(params: {
  fileId: string;
  line: number;
  name: string;
  kind: "struct" | "type-alias" | "cbuffer";
  detail?: string;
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
    detail: params.detail || params.kind,
    sourceKind: "generated",
  };
}

function createMacroSymbol(params: {
  fileId: string;
  line: number;
  name: string;
}): ViewerV2Symbol {
  return {
    symbolId: `sym:${params.fileId}:${params.line}:${params.name}:macro`,
    symbolKey: `macro:${params.fileId}:${params.name}:${params.line}`,
    fileId: params.fileId,
    kind: "macro",
    name: params.name,
    range: {
      start: { line: params.line, col: 1 },
      end: { line: params.line, col: Math.max(2, params.name.length + 1) },
    },
    detail: "#define macro",
    signature: `#define ${params.name}`,
    signatureHash: `sig:${params.fileId}:${params.name}:${params.line}`,
    sourceKind: "generated",
  };
}

function buildReachableSourceFingerprint(store: IndexStore, fileId: string, source: string): string {
  const reachable = new Set<string>([fileId, ...store.getIncludeTargetsTransitive(fileId)]);
  return [...reachable]
    .sort((left, right) => left.localeCompare(right, "en", { sensitivity: "base" }))
    .map((nextFileId) => {
      if (nextFileId === fileId) {
        return `${nextFileId}:${hashString(source.replace(/\r\n/g, "\n"))}`;
      }
      const doc = store.getDocument(nextFileId);
      return doc ? `${nextFileId}:${doc.ast.sourceHash}` : "";
    })
    .filter(Boolean)
    .join("|");
}

function openCompositeDocument(params: {
  store: IndexStore;
  fileId: string;
  source: string;
  version?: number;
}): ReturnType<typeof parseDocument> {
  const includeGraph = params.store.getConfig().includeGraph;
  const preprocessOverride = preprocessHlslSourceComposite({
    fileId: params.fileId,
    source: params.source,
    includeGraph,
    externalDefines: params.store.getExternalMacros(),
    resolveIncludeSource: (targetFileId) => {
      if (targetFileId === params.fileId) return params.source;
      return params.store.getDocument(targetFileId)?.source || null;
    },
    reachableSourceFingerprint: buildReachableSourceFingerprint(params.store, params.fileId, params.source),
  });
  const doc = parseDocument({
    fileId: params.fileId,
    language: "hlsl",
    source: params.source,
    version: params.version || 1,
    includeGraph,
    externalDefines: params.store.getExternalMacros(),
    preprocessOverride,
  });
  params.store.setDocument(doc);
  return doc;
}

function findSemanticToken(params: {
  source: string;
  tokens: Awaited<ReturnType<typeof resolveSemanticTokens>>["tokens"];
  line: number;
  name: string;
}) {
  const { source, tokens, line, name } = params;
  const lineText = source.split("\n")[line - 1] || "";
  return tokens.find((token) => (
    token.line === line
    && lineText.slice(token.startCol - 1, token.startCol - 1 + token.length) === name
  )) || null;
}

const CONDITIONAL_DIRECTIVE_SOURCE = createSource([
  "float4 ResolveGI() : SV_Target {",
  "#if defined(_SCREEN_SPACE_IRRADIANCE)",
  "  return 1;",
  "#elif defined(DYNAMICLIGHTMAP_ON)",
  "  return 2;",
  "#elif !defined(LIGHTMAP_ON) && (defined(PROBE_VOLUMES_L1) || defined(PROBE_VOLUMES_L2))",
  "  return 3;",
  "#else",
  "  return 4;",
  "#endif",
  "}",
]);

const UNSUPPORTED_IF_OPERATOR_SOURCE = createSource([
  "#if FEATURE_LEVEL == 2",
  "float unsupportedEq = 1;",
  "#else",
  "float unsupportedEq = 0;",
  "#endif",
  "",
  "#if FEATURE_LEVEL + EXTRA_FEATURES",
  "float unsupportedAdd = 1;",
  "#else",
  "float unsupportedAdd = 0;",
  "#endif",
  "",
  "#if (FEATURE_LEVEL > 0) && defined(ADVANCED_BRANCH)",
  "float unsupportedMixedAnd = 1;",
  "#else",
  "float unsupportedMixedAnd = 0;",
  "#endif",
  "",
  "#if !(FEATURE_LEVEL > 0) || defined(ADVANCED_BRANCH)",
  "float unsupportedMixedNegation = 1;",
  "#else",
  "float unsupportedMixedNegation = 0;",
  "#endif",
]);

const NESTED_DEFINE_SOURCE = createSource([
  "#if !defined(_RECEIVE_SHADOWS_OFF)",
  "    #if defined(_MAIN_LIGHT_SHADOWS) || defined(_MAIN_LIGHT_SHADOWS_CASCADE) || defined(_MAIN_LIGHT_SHADOWS_SCREEN)",
  "        #define MAIN_LIGHT_CALCULATE_SHADOWS",
  "",
  "        #if defined(_MAIN_LIGHT_SHADOWS) || (defined(_MAIN_LIGHT_SHADOWS_SCREEN) && !defined(_SURFACE_TYPE_TRANSPARENT))",
  "            #define REQUIRES_VERTEX_SHADOW_COORD_INTERPOLATOR",
  "        #endif",
  "    #endif",
  "",
  "    #if defined(_ADDITIONAL_LIGHT_SHADOWS)",
  "        #define ADDITIONAL_LIGHT_CALCULATE_SHADOWS",
  "    #endif",
  "#endif",
  "",
  "#if defined(MAIN_LIGHT_CALCULATE_SHADOWS)",
  "float applyShadow = 1;",
  "#endif",
]);

const CONDITIONAL_VARIANT_SOURCE = createSource([
  "#define SHADOWMASK_NAME unity_ShadowMask",
  "#define SHADOWMASK_SAMPLER_NAME samplerunity_ShadowMask",
  "#define SHADOWMASK_SAMPLE_EXTRA_ARGS",
  "",
  "#if defined(SHADOWS_SHADOWMASK) && defined(LIGHTMAP_ON)",
  "    #if defined(LIGHTMAP_BICUBIC_SAMPLING)",
  "    #define SAMPLE_SHADOWMASK(uv) SampleLightmapBicubic(SHADOWMASK_NAME, SHADOWMASK_SAMPLER_NAME, uv SHADOWMASK_SAMPLE_EXTRA_ARGS);",
  "    #else",
  "    #define SAMPLE_SHADOWMASK(uv) SAMPLE_TEXTURE2D_LIGHTMAP(SHADOWMASK_NAME, SHADOWMASK_SAMPLER_NAME, uv SHADOWMASK_SAMPLE_EXTRA_ARGS);",
  "    #endif",
  "#elif !defined(LIGHTMAP_ON)",
  "    #define SAMPLE_SHADOWMASK(uv) unity_ProbesOcclusion;",
  "#else",
  "    #define SAMPLE_SHADOWMASK(uv) half4(1, 1, 1, 1);",
  "#endif",
  "",
  "#define REQUIRES_WORLD_SPACE_POS_INTERPOLATOR",
  "",
  "#if defined(LIGHTMAP_ON) || defined(LIGHTMAP_SHADOW_MIXING) || defined(SHADOWS_SHADOWMASK)",
  "#define CALCULATE_BAKED_SHADOWS",
  "#endif",
  "",
  "half4 UseShadowMask() : SV_Target {",
  "    return SAMPLE_SHADOWMASK(0);",
  "}",
]);

const INCLUDE_DERIVED_DEFINE_CHILD_SOURCE = createSource([
  "#if !defined(_RECEIVE_SHADOWS_OFF)",
  "    #if defined(_MAIN_LIGHT_SHADOWS) || defined(_MAIN_LIGHT_SHADOWS_CASCADE) || defined(_MAIN_LIGHT_SHADOWS_SCREEN)",
  "        #define MAIN_LIGHT_CALCULATE_SHADOWS",
  "    #endif",
  "#endif",
]);

const INCLUDE_DERIVED_DEFINE_PARENT_SOURCE = createSource([
  "#include \"Shadows.hlsl\"",
  "#if 0",
  "float4 shadowCoord = 0;",
  "#elif defined(MAIN_LIGHT_CALCULATE_SHADOWS)",
  "float4 shadowCoord = 1;",
  "#else",
  "float4 shadowCoord = 2;",
  "#endif",
]);

const INCLUDE_VARIANT_CHILD_SOURCE = createSource([
  "#if defined(SHADOWS_SHADOWMASK) && defined(LIGHTMAP_ON)",
  "    #define SAMPLE_SHADOWMASK(uv) SAMPLE_TEXTURE2D_LIGHTMAP(unity_ShadowMask, samplerunity_ShadowMask, uv);",
  "#elif !defined(LIGHTMAP_ON)",
  "    #define SAMPLE_SHADOWMASK(uv) unity_ProbesOcclusion;",
  "#else",
  "    #define SAMPLE_SHADOWMASK(uv) half4(1, 1, 1, 1);",
  "#endif",
  "",
  "#if defined(LIGHTMAP_ON) || defined(LIGHTMAP_SHADOW_MIXING) || defined(SHADOWS_SHADOWMASK)",
  "#define CALCULATE_BAKED_SHADOWS",
  "#endif",
]);

const INCLUDE_VARIANT_PARENT_SOURCE = createSource([
  "#include \"ShadowMaskVariants.hlsl\"",
  "#if defined(CALCULATE_BAKED_SHADOWS)",
  "half4 UseShadowMask() : SV_Target {",
  "    return SAMPLE_SHADOWMASK(0);",
  "}",
  "#else",
  "half4 UseShadowMask() : SV_Target {",
  "    return half4(0, 0, 0, 0);",
  "}",
  "#endif",
]);

const CYCLIC_INCLUDE_A_SOURCE = createSource([
  "#ifndef A_GUARD",
  "#define A_GUARD",
  "#include \"B.hlsl\"",
  "#define A_DONE",
  "#endif",
]);

const CYCLIC_INCLUDE_B_SOURCE = createSource([
  "#ifndef B_GUARD",
  "#define B_GUARD",
  "#include \"A.hlsl\"",
  "#define B_DONE",
  "#endif",
]);

const ACTUAL_DEMAND_CHILD_SOURCE = createSource([
  "#if defined(USE_NEEDED)",
  "#include \"Needed.hlsl\"",
  "#endif",
  "#if 0",
  "#include \"Unused.hlsl\"",
  "#endif",
]);

const INCLUDE_SENSITIVE_UNKNOWN_CHILD_SOURCE = createSource([
  "#define X 1",
]);

const INCLUDE_SENSITIVE_UNKNOWN_PARENT_SOURCE = createSource([
  "#include \"Helper.hlsl\"",
  "#if !defined(X)",
  "float includeSensitive = 1;",
  "#else",
  "float includeSensitive = 0;",
  "#endif",
]);

const UNKNOWN_BRANCH_DEFINE_SOURCE = createSource([
  "#include \"Helper.hlsl\"",
  "#if !defined(X)",
  "#define LEAKED_FAST_ONLY 1",
  "float leakedFastOnly = 1;",
  "#else",
  "float leakedFastOnly = 0;",
  "#endif",
  "#if defined(LEAKED_FAST_ONLY)",
  "float followupLeak = 1;",
  "#else",
  "float followupLeak = 0;",
  "#endif",
]);

const TYPE_POSITION_CHILD_SOURCE = createSource([
  "struct RemoteType { float value; };",
]);

const TYPE_POSITION_PARENT_SOURCE = createSource([
  "#include \"RemoteType.hlsl\"",
  "RemoteType remoteValue;",
  "RemoteType BuildRemoteType()",
  "{",
  "  RemoteType localValue;",
  "  return localValue;",
  "}",
]);

const HYBRID_SEMANTIC_HIGHLIGHT_SOURCE = createSource([
  "struct Attributes {",
  "  float3 positionOS;",
  "};",
  "",
  "struct Varyings {",
  "  float4 positionCS;",
  "};",
  "",
  "struct InputData {",
  "  float3 normalWS;",
  "};",
  "",
  "struct VertexPositionInputs {",
  "  float4 positionCS;",
  "};",
  "",
  "void InitializeInputData(",
  "  Varyings input,",
  "  half3 normalTS,",
  "  out InputData inputData",
  ")",
  "{",
  "  VertexPositionInputs vertexInput = GetVertexPositionInputs(input.positionCS.xyz);",
  "}",
  "",
  "#if defined(REQUIRES_WORLD_SPACE_TANGENT_INTERPOLATOR) || defined(REQUIRES_TANGENT_SPACE_VIEW_DIR_INTERPOLATOR)",
  "float activeMacroBranch = 1;",
  "#endif",
  "#if defined(DirectMacroOnly)",
  "float directMacroBranch = 1;",
  "#endif",
]);

const MERGED_SEMANTIC_CONTEXT_SOURCE = createSource([
  "BridgeOnlyType bridgeValue;",
  "#if defined(BridgeOnlyMacro)",
  "float overlayMacro = 1;",
  "#endif",
  "#if defined(DirectMacroOnly)",
  "float directMacro = 1;",
  "#endif",
]);

const DECLARATION_AWARE_DIAGNOSTICS_SOURCE = createSource([
  "struct StarterVaryings {",
  "  float4 positionCS : SV_POSITION;",
  "  float2 uv : TEXCOORD0;",
  "  half fogFactor : TEXCOORD4;",
  "};",
  "",
  "StarterVaryings BuildStarterVaryings(float2 inputUv : TEXCOORD1)",
  "{",
  "  StarterVaryings output;",
  "  output.positionCS = float4(0, 0, 0, 1);",
  "  output.uv = inputUv;",
  "  output.fogFactor = 0.0h;",
  "  UnknownThing broken;",
  "  return output;",
  "}",
]);

function testConditionalDirectiveLineTruth(): void {
  const preprocess = preprocessHlslSource({
    fileId: "Tests/ConditionalTruth.hlsl",
    source: CONDITIONAL_DIRECTIVE_SOURCE,
    externalDefines: ["PROBE_VOLUMES_L1"],
  });
  const takenElifLine = findLineContaining(CONDITIONAL_DIRECTIVE_SOURCE, "#elif !defined(LIGHTMAP_ON)");
  const takenBodyLine = findLineContaining(CONDITIONAL_DIRECTIVE_SOURCE, "return 3;");
  const skippedElifLine = findLineContaining(CONDITIONAL_DIRECTIVE_SOURCE, "#elif defined(DYNAMICLIGHTMAP_ON)");
  const elseLine = findLineContaining(CONDITIONAL_DIRECTIVE_SOURCE, "#else");

  expectLineState(preprocess, takenElifLine, "active", "conditional-elif");
  expectLineState(preprocess, takenBodyLine, "active", "conditional-body");
  expectLineState(preprocess, skippedElifLine, "inactive", "conditional-skipped-elif");
  expectLineState(preprocess, elseLine, "inactive", "conditional-else");

  const lineState = preprocess.lineStates.get(takenElifLine);
  assert(lineState?.guardExpr?.includes("!defined(LIGHTMAP_ON)"), "conditional-elif guardExpr must preserve LIGHTMAP_ON test");
  assert(lineState?.guardExpr?.includes("defined(PROBE_VOLUMES_L1)"), "conditional-elif guardExpr must preserve PROBE_VOLUMES_L1 test");
}

function testNestedDerivedDefinePropagation(): void {
  const preprocess = preprocessHlslSource({
    fileId: "Tests/NestedDerivedDefines.hlsl",
    source: NESTED_DEFINE_SOURCE,
    externalDefines: ["_MAIN_LIGHT_SHADOWS", "_ADDITIONAL_LIGHT_SHADOWS"],
  });

  const mainLight = expectDefine(preprocess, "MAIN_LIGHT_CALCULATE_SHADOWS");
  const requiresVertex = expectDefine(preprocess, "REQUIRES_VERTEX_SHADOW_COORD_INTERPOLATOR");
  const additionalLight = expectDefine(preprocess, "ADDITIONAL_LIGHT_CALCULATE_SHADOWS");

  assert(mainLight.source === "directive", "MAIN_LIGHT_CALCULATE_SHADOWS should be directive-derived");
  assert(mainLight.line === findLineContaining(NESTED_DEFINE_SOURCE, "#define MAIN_LIGHT_CALCULATE_SHADOWS"), "MAIN_LIGHT_CALCULATE_SHADOWS line mismatch");
  assert(mainLight.guardExpr?.includes("defined(_MAIN_LIGHT_SHADOWS)"), "MAIN_LIGHT_CALCULATE_SHADOWS guard must keep upstream shadow macro");
  assert(requiresVertex.guardExpr?.includes("defined(_MAIN_LIGHT_SHADOWS)"), "REQUIRES_VERTEX_SHADOW_COORD_INTERPOLATOR guard must keep nested shadow macro");
  assert(additionalLight.guardExpr?.includes("defined(_ADDITIONAL_LIGHT_SHADOWS)"), "ADDITIONAL_LIGHT_CALCULATE_SHADOWS guard must keep additional-light macro");

  const derivedUseLine = findLineContaining(NESTED_DEFINE_SOURCE, "#if defined(MAIN_LIGHT_CALCULATE_SHADOWS)");
  expectLineState(preprocess, derivedUseLine, "active", "derived-define-followup");
}

function testUnsupportedIfOperatorsFallbackActive(): void {
  const preprocess = preprocessHlslSource({
    fileId: "Tests/UnsupportedIfOperators.hlsl",
    source: UNSUPPORTED_IF_OPERATOR_SOURCE,
    externalDefines: ["FEATURE_LEVEL", "EXTRA_FEATURES"],
  });
  const eqLine = findLineContaining(UNSUPPORTED_IF_OPERATOR_SOURCE, "#if FEATURE_LEVEL == 2");
  const eqBodyLine = findLineContaining(UNSUPPORTED_IF_OPERATOR_SOURCE, "float unsupportedEq = 1;");
  const eqElseLine = findLineContaining(UNSUPPORTED_IF_OPERATOR_SOURCE, "#else");
  const addLine = findLineContaining(UNSUPPORTED_IF_OPERATOR_SOURCE, "#if FEATURE_LEVEL + EXTRA_FEATURES");
  const addBodyLine = findLineContaining(UNSUPPORTED_IF_OPERATOR_SOURCE, "float unsupportedAdd = 1;");
  const mixedAndLine = findLineContaining(UNSUPPORTED_IF_OPERATOR_SOURCE, "#if (FEATURE_LEVEL > 0) && defined(ADVANCED_BRANCH)");
  const mixedAndElseLine = findLineContaining(UNSUPPORTED_IF_OPERATOR_SOURCE, "float unsupportedMixedAnd = 0;");
  const mixedNegationLine = findLineContaining(UNSUPPORTED_IF_OPERATOR_SOURCE, "#if !(FEATURE_LEVEL > 0) || defined(ADVANCED_BRANCH)");
  const mixedNegationElseLine = findLineContaining(UNSUPPORTED_IF_OPERATOR_SOURCE, "float unsupportedMixedNegation = 0;");

  expectLineState(preprocess, eqLine, "active", "unsupported-eq-directive");
  expectLineState(preprocess, eqBodyLine, "active", "unsupported-eq-body");
  expectLineState(preprocess, eqElseLine, "inactive", "unsupported-eq-else");
  expectLineState(preprocess, addLine, "active", "unsupported-add-directive");
  expectLineState(preprocess, addBodyLine, "active", "unsupported-add-body");
  expectLineState(preprocess, mixedAndLine, "inactive", "unsupported-mixed-and-directive");
  expectLineState(preprocess, mixedAndElseLine, "active", "unsupported-mixed-and-else");
  expectLineState(preprocess, mixedNegationLine, "inactive", "unsupported-mixed-negation-directive");
  expectLineState(preprocess, mixedNegationElseLine, "active", "unsupported-mixed-negation-else");

  const preprocessWithAdvancedBranch = preprocessHlslSource({
    fileId: "Tests/UnsupportedIfOperatorsAdvanced.hlsl",
    source: UNSUPPORTED_IF_OPERATOR_SOURCE,
    externalDefines: ["FEATURE_LEVEL", "EXTRA_FEATURES", "ADVANCED_BRANCH"],
  });
  const mixedAndBodyLine = findLineContaining(UNSUPPORTED_IF_OPERATOR_SOURCE, "float unsupportedMixedAnd = 1;");
  const mixedNegationBodyLine = findLineContaining(UNSUPPORTED_IF_OPERATOR_SOURCE, "float unsupportedMixedNegation = 1;");

  expectLineState(preprocessWithAdvancedBranch, mixedAndLine, "active", "unsupported-mixed-and-directive-advanced");
  expectLineState(preprocessWithAdvancedBranch, mixedAndBodyLine, "active", "unsupported-mixed-and-body-advanced");
  expectLineState(preprocessWithAdvancedBranch, mixedAndElseLine, "inactive", "unsupported-mixed-and-else-advanced");
  expectLineState(preprocessWithAdvancedBranch, mixedNegationLine, "active", "unsupported-mixed-negation-directive-advanced");
  expectLineState(preprocessWithAdvancedBranch, mixedNegationBodyLine, "active", "unsupported-mixed-negation-body-advanced");
}

function testConditionalVariantSelection(): void {
  const litLightmap = preprocessHlslSource({
    fileId: "Tests/ConditionalVariantSelection.hlsl",
    source: CONDITIONAL_VARIANT_SOURCE,
    externalDefines: ["SHADOWS_SHADOWMASK", "LIGHTMAP_ON"],
  });
  const lightmapVariant = expectDefine(litLightmap, "SAMPLE_SHADOWMASK");
  expectDefine(litLightmap, "CALCULATE_BAKED_SHADOWS");
  assert(lightmapVariant.kind === "function", "SAMPLE_SHADOWMASK should retain function-like macro kind");
  assert(lightmapVariant.parameters?.join(",") === "uv", "SAMPLE_SHADOWMASK parameters should preserve uv");
  assert(
    lightmapVariant.replacementText?.includes("SAMPLE_TEXTURE2D_LIGHTMAP"),
    "SAMPLE_SHADOWMASK should select the lightmap variant when LIGHTMAP_ON is enabled",
  );

  const noLightmap = preprocessHlslSource({
    fileId: "Tests/ConditionalVariantSelectionNoLightmap.hlsl",
    source: CONDITIONAL_VARIANT_SOURCE,
    externalDefines: ["SHADOWS_SHADOWMASK"],
  });
  const noLightmapVariant = expectDefine(noLightmap, "SAMPLE_SHADOWMASK");
  expectDefine(noLightmap, "CALCULATE_BAKED_SHADOWS");
  assert(
    noLightmapVariant.replacementText?.includes("unity_ProbesOcclusion"),
    "SAMPLE_SHADOWMASK should select the !LIGHTMAP_ON variant when LIGHTMAP_ON is absent",
  );
}

function testLitPresetContract(): void {
  const litPreset = new Set(resolveHighlightPresetMacros("lit-default"));
  assert(litPreset.has("INSTANCING_ON"), "lit-default must enable INSTANCING_ON");
  assert(litPreset.has("_MAIN_LIGHT_SHADOWS_CASCADE"), "lit-default must enable _MAIN_LIGHT_SHADOWS_CASCADE");
  assert(litPreset.has("_NORMALMAP"), "lit-default must enable _NORMALMAP");
  assert(litPreset.has("_EMISSION"), "lit-default must enable _EMISSION");
  assert(litPreset.has("_METALLICSPECGLOSSMAP"), "lit-default must enable _METALLICSPECGLOSSMAP");
  assert(litPreset.has("_OCCLUSIONMAP"), "lit-default must enable _OCCLUSIONMAP");
  // Schema 3: optional material features (smoothness from albedo alpha, detail maps) are off.
  assert(!litPreset.has("_SMOOTHNESS_TEXTURE_ALBEDO_CHANNEL_A"), "lit-default must keep smoothness in the metallic map");
  assert(!litPreset.has("_DETAIL_MULX2"), "lit-default must not enable detail maps");
  assert(!litPreset.has("SHADER_API_D3D11"), "presets hold keywords only (no platform defines)");
  assert(!litPreset.has("UNITY_INSTANCING_ENABLED"), "lit-default must not expose the derived UNITY_INSTANCING_ENABLED alias");
  assert(!litPreset.has("_RECEIVE_SHADOWS_OFF"), "lit-default must not enable _RECEIVE_SHADOWS_OFF");
  assert(!litPreset.has("_SURFACE_TYPE_TRANSPARENT"), "lit-default must not enable transparent surface");
  assert(!litPreset.has("_ALPHATEST_ON"), "lit-default must not enable alpha test by default");
  assert(!litPreset.has("_SPECULAR_SETUP"), "lit-default must not switch to the specular workflow by default");

  const reflectionPreset = new Set(resolveHighlightPresetMacros("lit-reflection-probes"));
  assert(reflectionPreset.has("_REFLECTION_PROBE_ATLAS"), "lit-reflection-probes must enable _REFLECTION_PROBE_ATLAS");
}

function testLegacyExternalMacroAliasNormalization(): void {
  const normalized = new Set(normalizeMacroTokenList([
    "UNITY_INSTANCING_ENABLED",
    "UNITY_PROCEDURAL_INSTANCING_ENABLED",
    "UNITY_DOTS_INSTANCING_ENABLED",
    "UNITY_STEREO_INSTANCING_ENABLED",
    "UNITY_STEREO_MULTIVIEW_ENABLED",
    "_FORWARD_PLUS",
  ]));
  assert(normalized.has("_CLUSTER_LIGHT_LOOP"), "legacy _FORWARD_PLUS must normalize to _CLUSTER_LIGHT_LOOP");
  assert(normalized.has("INSTANCING_ON"), "legacy UNITY_INSTANCING_ENABLED must normalize to INSTANCING_ON");
  assert(normalized.has("PROCEDURAL_INSTANCING_ON"), "legacy UNITY_PROCEDURAL_INSTANCING_ENABLED must normalize to PROCEDURAL_INSTANCING_ON");
  assert(normalized.has("DOTS_INSTANCING_ON"), "legacy UNITY_DOTS_INSTANCING_ENABLED must normalize to DOTS_INSTANCING_ON");
  assert(normalized.has("STEREO_INSTANCING_ON"), "legacy UNITY_STEREO_INSTANCING_ENABLED must normalize to STEREO_INSTANCING_ON");
  assert(normalized.has("STEREO_MULTIVIEW_ON"), "legacy UNITY_STEREO_MULTIVIEW_ENABLED must normalize to STEREO_MULTIVIEW_ON");
  assert(!normalized.has("UNITY_INSTANCING_ENABLED"), "legacy instancing alias should not remain after normalization");
}

function testFastLocalPrecisionModeDoesNotPropagateIncludeDerivedDefines(): void {
  const childFileId = "Tests/Shadows.hlsl";
  const parentFileId = "Tests/LitForwardPass.hlsl";
  const includeGraph = [createIncludeEdge(parentFileId, childFileId, 1, "Shadows.hlsl")];
  const preprocess = preprocessHlslSource({
    fileId: parentFileId,
    source: INCLUDE_DERIVED_DEFINE_PARENT_SOURCE,
    includeGraph,
    externalDefines: ["_MAIN_LIGHT_SHADOWS_CASCADE"],
  });
  const activeElifLine = findLineContaining(INCLUDE_DERIVED_DEFINE_PARENT_SOURCE, "#elif defined(MAIN_LIGHT_CALCULATE_SHADOWS)");
  const activeBodyLine = findLineContaining(INCLUDE_DERIVED_DEFINE_PARENT_SOURCE, "float4 shadowCoord = 1;");
  const elseLine = findLineContaining(INCLUDE_DERIVED_DEFINE_PARENT_SOURCE, "#else");
  const elseBodyLine = findLineContaining(INCLUDE_DERIVED_DEFINE_PARENT_SOURCE, "float4 shadowCoord = 2;");

  assert(
    !preprocess.activeDefineTable.has("MAIN_LIGHT_CALCULATE_SHADOWS"),
    "fast local preprocess must not materialize include-derived MAIN_LIGHT_CALCULATE_SHADOWS",
  );
  expectLineState(preprocess, findLineContaining(INCLUDE_DERIVED_DEFINE_PARENT_SOURCE, "#if 0"), "inactive", "fast-local-include-derived-if");
  expectUnknownLineIsNeutral(preprocess, activeElifLine, "fast-local-include-derived-elif");
  expectUnknownLineIsNeutral(preprocess, activeBodyLine, "fast-local-include-derived-body");
  expectUnknownLineIsNeutral(preprocess, elseLine, "fast-local-include-derived-else");
  expectUnknownLineIsNeutral(preprocess, elseBodyLine, "fast-local-include-derived-else-body");
}

function testFastIncludeSensitiveConditionalsStayUnknown(): void {
  const childFileId = "Tests/Helper.hlsl";
  const parentFileId = "Tests/IncludeSensitive.hlsl";
  const includeGraph = [createIncludeEdge(parentFileId, childFileId, 1, "Helper.hlsl")];
  const preprocess = preprocessHlslSource({
    fileId: parentFileId,
    source: INCLUDE_SENSITIVE_UNKNOWN_PARENT_SOURCE,
    includeGraph,
  });
  const ifLine = findLineContaining(INCLUDE_SENSITIVE_UNKNOWN_PARENT_SOURCE, "#if !defined(X)");
  const bodyLine = findLineContaining(INCLUDE_SENSITIVE_UNKNOWN_PARENT_SOURCE, "float includeSensitive = 1;");
  const elseLine = findLineContaining(INCLUDE_SENSITIVE_UNKNOWN_PARENT_SOURCE, "#else");
  const elseBodyLine = findLineContaining(INCLUDE_SENSITIVE_UNKNOWN_PARENT_SOURCE, "float includeSensitive = 0;");

  expectUnknownLineIsNeutral(preprocess, ifLine, "fast-include-sensitive-if");
  expectUnknownLineIsNeutral(preprocess, bodyLine, "fast-include-sensitive-body");
  expectUnknownLineIsNeutral(preprocess, elseLine, "fast-include-sensitive-else");
  expectUnknownLineIsNeutral(preprocess, elseBodyLine, "fast-include-sensitive-else-body");
}

function testUnknownBranchDoesNotLeakDefines(): void {
  const childFileId = "Tests/Helper.hlsl";
  const parentFileId = "Tests/UnknownDefineLeak.hlsl";
  const includeGraph = [createIncludeEdge(parentFileId, childFileId, 1, "Helper.hlsl")];
  const preprocess = preprocessHlslSource({
    fileId: parentFileId,
    source: UNKNOWN_BRANCH_DEFINE_SOURCE,
    includeGraph,
  });
  const unknownDefineLine = findLineContaining(UNKNOWN_BRANCH_DEFINE_SOURCE, "#define LEAKED_FAST_ONLY 1");
  const followupIfLine = findLineContaining(UNKNOWN_BRANCH_DEFINE_SOURCE, "#if defined(LEAKED_FAST_ONLY)");

  expectUnknownLineIsNeutral(preprocess, unknownDefineLine, "unknown-branch-define");
  expectUnknownLineIsNeutral(preprocess, followupIfLine, "unknown-branch-followup-if");
  assert(
    !preprocess.activeDefineTable.has("LEAKED_FAST_ONLY"),
    "defines inside an unknown branch must not mutate the fast-mode define table",
  );
}

async function testIncludeAwareDerivedDefineTruth(): Promise<void> {
  const childFileId = "Tests/Shadows.hlsl";
  const parentFileId = "Tests/LitForwardPass.hlsl";
  const includeGraph = [createIncludeEdge(parentFileId, childFileId, 1, "Shadows.hlsl")];
  const store = new IndexStore();
  store.configure(createConfig({
    files: [
      { fileId: parentFileId, language: "hlsl", lineCount: INCLUDE_DERIVED_DEFINE_PARENT_SOURCE.split("\n").length },
      { fileId: childFileId, language: "hlsl", lineCount: INCLUDE_DERIVED_DEFINE_CHILD_SOURCE.split("\n").length },
    ],
    includeGraph,
  }));
  store.setExternalMacros(["_MAIN_LIGHT_SHADOWS_CASCADE"]);

  openCompositeDocument({ store, fileId: childFileId, source: INCLUDE_DERIVED_DEFINE_CHILD_SOURCE });
  const parentDoc = openCompositeDocument({ store, fileId: parentFileId, source: INCLUDE_DERIVED_DEFINE_PARENT_SOURCE });
  const derivedDefine = expectDefine(parentDoc.preprocess, "MAIN_LIGHT_CALCULATE_SHADOWS");
  assert(derivedDefine.originFileId === childFileId, "include-derived macro must keep originFileId from child include");

  const activeElifLine = findLineContaining(INCLUDE_DERIVED_DEFINE_PARENT_SOURCE, "#elif defined(MAIN_LIGHT_CALCULATE_SHADOWS)");
  const activeBodyLine = findLineContaining(INCLUDE_DERIVED_DEFINE_PARENT_SOURCE, "float4 shadowCoord = 1;");
  const elseLine = findLineContaining(INCLUDE_DERIVED_DEFINE_PARENT_SOURCE, "#else");
  expectLineState(parentDoc.preprocess, activeElifLine, "active", "include-derived-elif");
  expectLineState(parentDoc.preprocess, activeBodyLine, "active", "include-derived-body");
  expectLineState(parentDoc.preprocess, elseLine, "inactive", "include-derived-else");

  const tokens = await resolveSemanticTokens(store, parentFileId);
  const macroToken = findSemanticToken({
    source: INCLUDE_DERIVED_DEFINE_PARENT_SOURCE,
    tokens: tokens.tokens,
    line: activeElifLine,
    name: "MAIN_LIGHT_CALCULATE_SHADOWS",
  });
  assert(macroToken?.tokenType === "macro", "include-derived define use-site should semantic-highlight as macro");
  assert(!macroToken?.tokenModifiers?.includes("inactive"), "include-derived define use-site must stay active");

  const disabledStore = new IndexStore();
  disabledStore.configure(createConfig({
    files: [
      { fileId: parentFileId, language: "hlsl", lineCount: INCLUDE_DERIVED_DEFINE_PARENT_SOURCE.split("\n").length },
      { fileId: childFileId, language: "hlsl", lineCount: INCLUDE_DERIVED_DEFINE_CHILD_SOURCE.split("\n").length },
    ],
    includeGraph,
  }));
  disabledStore.setExternalMacros(["_MAIN_LIGHT_SHADOWS_CASCADE", "_RECEIVE_SHADOWS_OFF"]);
  openCompositeDocument({ store: disabledStore, fileId: childFileId, source: INCLUDE_DERIVED_DEFINE_CHILD_SOURCE });
  const disabledParentDoc = openCompositeDocument({
    store: disabledStore,
    fileId: parentFileId,
    source: INCLUDE_DERIVED_DEFINE_PARENT_SOURCE,
  });
  expectLineState(disabledParentDoc.preprocess, activeElifLine, "inactive", "include-derived-disabled-elif");
  expectLineState(disabledParentDoc.preprocess, elseLine, "active", "include-derived-disabled-else");
}

async function testPreciseIncludeSensitiveConditionalResolvesDeterministically(): Promise<void> {
  const childFileId = "Tests/Helper.hlsl";
  const parentFileId = "Tests/IncludeSensitive.hlsl";
  const includeGraph = [createIncludeEdge(parentFileId, childFileId, 1, "Helper.hlsl")];
  const store = new IndexStore();
  store.configure(createConfig({
    files: [
      { fileId: parentFileId, language: "hlsl", lineCount: INCLUDE_SENSITIVE_UNKNOWN_PARENT_SOURCE.split("\n").length },
      { fileId: childFileId, language: "hlsl", lineCount: INCLUDE_SENSITIVE_UNKNOWN_CHILD_SOURCE.split("\n").length },
    ],
    includeGraph,
  }));
  openCompositeDocument({ store, fileId: childFileId, source: INCLUDE_SENSITIVE_UNKNOWN_CHILD_SOURCE });
  const parentDoc = openCompositeDocument({ store, fileId: parentFileId, source: INCLUDE_SENSITIVE_UNKNOWN_PARENT_SOURCE });
  const ifLine = findLineContaining(INCLUDE_SENSITIVE_UNKNOWN_PARENT_SOURCE, "#if !defined(X)");
  const bodyLine = findLineContaining(INCLUDE_SENSITIVE_UNKNOWN_PARENT_SOURCE, "float includeSensitive = 1;");
  const elseLine = findLineContaining(INCLUDE_SENSITIVE_UNKNOWN_PARENT_SOURCE, "#else");
  const elseBodyLine = findLineContaining(INCLUDE_SENSITIVE_UNKNOWN_PARENT_SOURCE, "float includeSensitive = 0;");

  expectLineState(parentDoc.preprocess, ifLine, "inactive", "precise-include-sensitive-if");
  expectLineState(parentDoc.preprocess, bodyLine, "inactive", "precise-include-sensitive-body");
  expectLineState(parentDoc.preprocess, elseLine, "active", "precise-include-sensitive-else");
  expectLineState(parentDoc.preprocess, elseBodyLine, "active", "precise-include-sensitive-else-body");
}

async function testSemanticTokensPreserveTypePositionStructClassification(): Promise<void> {
  const childFileId = "Tests/RemoteType.hlsl";
  const parentFileId = "Tests/TypeConsumer.hlsl";
  const includeGraph = [createIncludeEdge(parentFileId, childFileId, 1, "RemoteType.hlsl")];
  const store = new IndexStore();
  const config = createConfig({
    files: [
      { fileId: parentFileId, language: "hlsl", lineCount: TYPE_POSITION_PARENT_SOURCE.split("\n").length },
      { fileId: childFileId, language: "hlsl", lineCount: TYPE_POSITION_CHILD_SOURCE.split("\n").length },
    ],
    includeGraph,
  });
  config.domains.type.symbols = [
    createTypeSymbol({
      fileId: childFileId,
      line: 1,
      name: "RemoteType",
      kind: "struct",
      detail: "struct",
    }),
  ];
  store.configure(config);
  openCompositeDocument({ store, fileId: childFileId, source: TYPE_POSITION_CHILD_SOURCE });
  openCompositeDocument({ store, fileId: parentFileId, source: TYPE_POSITION_PARENT_SOURCE });

  const tokens = await resolveSemanticTokens(store, parentFileId);
  const declarationUseLine = findLineContaining(TYPE_POSITION_PARENT_SOURCE, "RemoteType remoteValue;");
  const returnTypeLine = findLineContaining(TYPE_POSITION_PARENT_SOURCE, "RemoteType BuildRemoteType()");
  const localTypeLine = findLineContaining(TYPE_POSITION_PARENT_SOURCE, "RemoteType localValue;");
  const declarationUseToken = findSemanticToken({
    source: TYPE_POSITION_PARENT_SOURCE,
    tokens: tokens.tokens,
    line: declarationUseLine,
    name: "RemoteType",
  });
  const returnTypeToken = findSemanticToken({
    source: TYPE_POSITION_PARENT_SOURCE,
    tokens: tokens.tokens,
    line: returnTypeLine,
    name: "RemoteType",
  });
  const localTypeToken = findSemanticToken({
    source: TYPE_POSITION_PARENT_SOURCE,
    tokens: tokens.tokens,
    line: localTypeLine,
    name: "RemoteType",
  });

  assert(declarationUseToken?.tokenType === "struct", "type-position struct uses must keep struct-class semantic highlighting");
  assert(returnTypeToken?.tokenType === "struct", "function return type positions must keep struct-class semantic highlighting");
  assert(localTypeToken?.tokenType === "struct", "local declaration type positions must keep struct-class semantic highlighting");
}

async function testSemanticTokensHybridAggressiveStructAndMacroHighlighting(): Promise<void> {
  const doc = createOpenDocument({
    fileId: "Tests/HybridSemanticHighlighting.hlsl",
    source: HYBRID_SEMANTIC_HIGHLIGHT_SOURCE,
    externalMacros: [
      "REQUIRES_TANGENT_SPACE_VIEW_DIR_INTERPOLATOR",
      "DirectMacroOnly",
    ],
  });
  const tokens = await resolveSemanticTokens(doc.store, doc.doc.fileId);

  const attributesDeclLine = findLineContaining(HYBRID_SEMANTIC_HIGHLIGHT_SOURCE, "struct Attributes {");
  const varyingsDeclLine = findLineContaining(HYBRID_SEMANTIC_HIGHLIGHT_SOURCE, "struct Varyings {");
  const varyingsParamLine = findLineContaining(HYBRID_SEMANTIC_HIGHLIGHT_SOURCE, "  Varyings input,");
  const inputDataParamLine = findLineContaining(HYBRID_SEMANTIC_HIGHLIGHT_SOURCE, "  out InputData inputData");
  const localTypeLine = findLineContaining(HYBRID_SEMANTIC_HIGHLIGHT_SOURCE, "  VertexPositionInputs vertexInput");
  const requiresLine = findLineContaining(
    HYBRID_SEMANTIC_HIGHLIGHT_SOURCE,
    "#if defined(REQUIRES_WORLD_SPACE_TANGENT_INTERPOLATOR)",
  );
  const directMacroLine = findLineContaining(HYBRID_SEMANTIC_HIGHLIGHT_SOURCE, "#if defined(DirectMacroOnly)");

  const attributesDeclToken = findSemanticToken({
    source: HYBRID_SEMANTIC_HIGHLIGHT_SOURCE,
    tokens: tokens.tokens,
    line: attributesDeclLine,
    name: "Attributes",
  });
  const varyingsDeclToken = findSemanticToken({
    source: HYBRID_SEMANTIC_HIGHLIGHT_SOURCE,
    tokens: tokens.tokens,
    line: varyingsDeclLine,
    name: "Varyings",
  });
  const varyingsParamToken = findSemanticToken({
    source: HYBRID_SEMANTIC_HIGHLIGHT_SOURCE,
    tokens: tokens.tokens,
    line: varyingsParamLine,
    name: "Varyings",
  });
  const inputDataParamToken = findSemanticToken({
    source: HYBRID_SEMANTIC_HIGHLIGHT_SOURCE,
    tokens: tokens.tokens,
    line: inputDataParamLine,
    name: "InputData",
  });
  const localTypeToken = findSemanticToken({
    source: HYBRID_SEMANTIC_HIGHLIGHT_SOURCE,
    tokens: tokens.tokens,
    line: localTypeLine,
    name: "VertexPositionInputs",
  });
  const requiresWorldSpaceToken = findSemanticToken({
    source: HYBRID_SEMANTIC_HIGHLIGHT_SOURCE,
    tokens: tokens.tokens,
    line: requiresLine,
    name: "REQUIRES_WORLD_SPACE_TANGENT_INTERPOLATOR",
  });
  const requiresViewDirToken = findSemanticToken({
    source: HYBRID_SEMANTIC_HIGHLIGHT_SOURCE,
    tokens: tokens.tokens,
    line: requiresLine,
    name: "REQUIRES_TANGENT_SPACE_VIEW_DIR_INTERPOLATOR",
  });
  const directMacroToken = findSemanticToken({
    source: HYBRID_SEMANTIC_HIGHLIGHT_SOURCE,
    tokens: tokens.tokens,
    line: directMacroLine,
    name: "DirectMacroOnly",
  });

  assert(attributesDeclToken?.tokenType === "struct", "struct declaration names must semantic-highlight as struct");
  assert(varyingsDeclToken?.tokenType === "struct", "struct declaration names must stay struct-colored");
  assert(varyingsParamToken?.tokenType === "struct", "parameter type positions must semantic-highlight with struct classification");
  assert(inputDataParamToken?.tokenType === "struct", "out-parameter type positions must keep struct semantic highlighting");
  assert(localTypeToken?.tokenType === "struct", "local declaration type positions must keep struct semantic highlighting");
  assert(requiresWorldSpaceToken?.tokenType === "macro", "conditional REQUIRES_* identifiers must semantic-highlight as macros");
  assert(requiresViewDirToken?.tokenType === "macro", "conditional REQUIRES_* identifiers must semantic-highlight as macros");
  assert(directMacroToken?.tokenType === "macro", "direct external macro identifiers must semantic-highlight even when not UPPER_SNAKE_CASE");
}

async function testMergedSemanticContextSupportsOverlayAndDiagnostics(): Promise<void> {
  const fileId = "Tests/MergedSemanticContext.hlsl";
  const bridgeFileId = "Tests/BridgeOverlay.hlsl";
  const store = new IndexStore();
  const config = createConfig({
    files: [
      { fileId, language: "hlsl", lineCount: MERGED_SEMANTIC_CONTEXT_SOURCE.split("\n").length },
      { fileId: bridgeFileId, language: "hlsl", lineCount: 1 },
    ],
  });
  config.domains.type.symbols = [
    createTypeSymbol({
      fileId: bridgeFileId,
      line: 1,
      name: "BridgeOnlyType",
      kind: "struct",
      detail: "struct",
    }),
  ];
  config.domains.macro.symbols = [
    createMacroSymbol({
      fileId: bridgeFileId,
      line: 1,
      name: "BridgeOnlyMacro",
    }),
  ];
  store.configure(config);
  store.setExternalMacros(["DirectMacroOnly"]);
  openCompositeDocument({
    store,
    fileId,
    source: MERGED_SEMANTIC_CONTEXT_SOURCE,
  });
  store.setAppliedAnalysisOverlay(fileId, {
    extraReachableFileIds: [bridgeFileId],
  });

  const tokens = await resolveSemanticTokens(store, fileId);
  const bridgeTypeLine = findLineContaining(MERGED_SEMANTIC_CONTEXT_SOURCE, "BridgeOnlyType bridgeValue;");
  const bridgeMacroLine = findLineContaining(MERGED_SEMANTIC_CONTEXT_SOURCE, "#if defined(BridgeOnlyMacro)");
  const directMacroLine = findLineContaining(MERGED_SEMANTIC_CONTEXT_SOURCE, "#if defined(DirectMacroOnly)");
  const bridgeTypeToken = findSemanticToken({
    source: MERGED_SEMANTIC_CONTEXT_SOURCE,
    tokens: tokens.tokens,
    line: bridgeTypeLine,
    name: "BridgeOnlyType",
  });
  const bridgeMacroToken = findSemanticToken({
    source: MERGED_SEMANTIC_CONTEXT_SOURCE,
    tokens: tokens.tokens,
    line: bridgeMacroLine,
    name: "BridgeOnlyMacro",
  });
  const directMacroToken = findSemanticToken({
    source: MERGED_SEMANTIC_CONTEXT_SOURCE,
    tokens: tokens.tokens,
    line: directMacroLine,
    name: "DirectMacroOnly",
  });

  assert(bridgeTypeToken?.tokenType === "struct", "bridge-only reachable type names must semantic-highlight through merged overlay truth");
  assert(bridgeMacroToken?.tokenType === "macro", "bridge-only reachable macro names must semantic-highlight through merged overlay truth");
  assert(directMacroToken?.tokenType === "macro", "direct macro settings must semantic-highlight through merged macro truth");

  const diagnostics = provideDiagnostics(store, fileId);
  const undefinedBridgeType = diagnostics.find((item) => item.message.includes("BridgeOnlyType"));
  const undefinedBridgeMacro = diagnostics.find((item) => item.message.includes("BridgeOnlyMacro"));
  const undefinedDirectMacro = diagnostics.find((item) => item.message.includes("DirectMacroOnly"));
  assert(!undefinedBridgeType, "diagnostics must share merged type truth with semantic highlighting");
  assert(!undefinedBridgeMacro, "diagnostics must share merged overlay macro truth with semantic highlighting");
  assert(!undefinedDirectMacro, "diagnostics must share merged direct-macro truth with semantic highlighting");
}

function testDiagnosticsStayQuietOnDeclarationsAndSemantics(): void {
  const fileId = "Tests/DeclarationAwareDiagnostics.hlsl";
  const { store } = createOpenDocument({
    fileId,
    source: DECLARATION_AWARE_DIAGNOSTICS_SOURCE,
    externalMacros: [],
  });
  const diagnostics = provideDiagnostics(store, fileId);
  const undefinedDiagnostics = diagnostics.filter((item) => item.code === "SEMANTIC_UNDEFINED_SYMBOL");
  const shouldStayQuiet = [
    "StarterVaryings",
    "positionCS",
    "uv",
    "fogFactor",
    "inputUv",
    "broken",
    "SV_POSITION",
    "TEXCOORD0",
    "TEXCOORD1",
    "TEXCOORD4",
  ];
  for (const name of shouldStayQuiet) {
    assert(
      !undefinedDiagnostics.some((item) => item.message.includes(`'${name}'`)),
      `${name} declaration/semantic positions must not report undefined-symbol diagnostics`,
    );
  }

  const unknownTypeDiagnostic = undefinedDiagnostics.find((item) => item.message.includes("'UnknownThing'")) || null;
  assert(unknownTypeDiagnostic, "true unknown type positions must still report undefined-symbol diagnostics");
}

function testIncludeAwareConditionalVariantSelection(): void {
  const childFileId = "Tests/ShadowMaskVariants.hlsl";
  const parentFileId = "Tests/LightingConsumer.hlsl";
  const includeGraph = [createIncludeEdge(parentFileId, childFileId, 1, "ShadowMaskVariants.hlsl")];
  const lightmapStore = new IndexStore();
  lightmapStore.configure(createConfig({
    files: [
      { fileId: parentFileId, language: "hlsl", lineCount: INCLUDE_VARIANT_PARENT_SOURCE.split("\n").length },
      { fileId: childFileId, language: "hlsl", lineCount: INCLUDE_VARIANT_CHILD_SOURCE.split("\n").length },
    ],
    includeGraph,
  }));
  lightmapStore.setExternalMacros(["SHADOWS_SHADOWMASK", "LIGHTMAP_ON"]);
  openCompositeDocument({ store: lightmapStore, fileId: childFileId, source: INCLUDE_VARIANT_CHILD_SOURCE });
  const lightmapParentDoc = openCompositeDocument({
    store: lightmapStore,
    fileId: parentFileId,
    source: INCLUDE_VARIANT_PARENT_SOURCE,
  });
  const selectedVariant = expectDefine(lightmapParentDoc.preprocess, "SAMPLE_SHADOWMASK");
  assert(
    selectedVariant.replacementText?.includes("SAMPLE_TEXTURE2D_LIGHTMAP"),
    "include-aware variant selection must keep the LIGHTMAP_ON shadowmask variant",
  );
  expectDefine(lightmapParentDoc.preprocess, "CALCULATE_BAKED_SHADOWS");
  expectLineState(
    lightmapParentDoc.preprocess,
    findLineContaining(INCLUDE_VARIANT_PARENT_SOURCE, "#if defined(CALCULATE_BAKED_SHADOWS)"),
    "active",
    "include-variant-lightmap-branch",
  );
  const lightmapDiagnostics = provideDiagnostics(lightmapStore, parentFileId);
  const lightmapUndefinedMacroCall = lightmapDiagnostics.find((item) => (
    item.code === "SEMANTIC_UNDEFINED_FUNCTION" && item.message.includes("SAMPLE_SHADOWMASK")
  ));
  assert(!lightmapUndefinedMacroCall, "include-aware shadowmask macro call must not report undefined function");

  const noLightmapStore = new IndexStore();
  noLightmapStore.configure(createConfig({
    files: [
      { fileId: parentFileId, language: "hlsl", lineCount: INCLUDE_VARIANT_PARENT_SOURCE.split("\n").length },
      { fileId: childFileId, language: "hlsl", lineCount: INCLUDE_VARIANT_CHILD_SOURCE.split("\n").length },
    ],
    includeGraph,
  }));
  noLightmapStore.setExternalMacros(["SHADOWS_SHADOWMASK"]);
  openCompositeDocument({ store: noLightmapStore, fileId: childFileId, source: INCLUDE_VARIANT_CHILD_SOURCE });
  const noLightmapParentDoc = openCompositeDocument({
    store: noLightmapStore,
    fileId: parentFileId,
    source: INCLUDE_VARIANT_PARENT_SOURCE,
  });
  const noLightmapVariant = expectDefine(noLightmapParentDoc.preprocess, "SAMPLE_SHADOWMASK");
  assert(
    noLightmapVariant.replacementText?.includes("unity_ProbesOcclusion"),
    "include-aware variant selection must keep the !LIGHTMAP_ON shadowmask variant",
  );
}

function testCompositeCycleSafety(): void {
  const fileA = "Tests/A.hlsl";
  const fileB = "Tests/B.hlsl";
  const includeGraph = [
    createIncludeEdge(fileA, fileB, 3, "B.hlsl"),
    createIncludeEdge(fileB, fileA, 3, "A.hlsl"),
  ];
  const store = new IndexStore();
  store.configure(createConfig({
    files: [
      { fileId: fileA, language: "hlsl", lineCount: CYCLIC_INCLUDE_A_SOURCE.split("\n").length },
      { fileId: fileB, language: "hlsl", lineCount: CYCLIC_INCLUDE_B_SOURCE.split("\n").length },
    ],
    includeGraph,
  }));

  openCompositeDocument({ store, fileId: fileB, source: CYCLIC_INCLUDE_B_SOURCE });
  const docA = openCompositeDocument({ store, fileId: fileA, source: CYCLIC_INCLUDE_A_SOURCE });
  expectDefine(docA.preprocess, "A_DONE");
  expectDefine(docA.preprocess, "B_DONE");
}

function testCompositeActualDemandMetadataTracksOnlyRequiredIncludes(): void {
  const rootFileId = "Tests/Root.hlsl";
  const childFileId = "Tests/Child.hlsl";
  const neededFileId = "Tests/Needed.hlsl";
  const unusedFileId = "Tests/Unused.hlsl";
  const rootSource = createSource(["#include \"Child.hlsl\""]);
  const includeGraph = [
    createIncludeEdge(rootFileId, childFileId, 1, "Child.hlsl"),
    createIncludeEdge(childFileId, neededFileId, 2, "Needed.hlsl"),
    createIncludeEdge(childFileId, unusedFileId, 5, "Unused.hlsl"),
  ];
  const result = preprocessHlslSourceCompositeWithMetadata({
    fileId: rootFileId,
    source: rootSource,
    includeGraph,
    externalDefines: ["USE_NEEDED"],
    resolveIncludeSource: (targetFileId) => {
      if (targetFileId === rootFileId) return rootSource;
      if (targetFileId === childFileId) return ACTUAL_DEMAND_CHILD_SOURCE;
      return null;
    },
    reachableSourceFingerprint: `${rootFileId}:h-root`,
  });

  assert(result.demand.requiredSourceComplete === false, "actual-demand metadata must report missing active include sources");
  assert(result.demand.requiredSourceMissingCount === 1, "actual-demand metadata must count only missing active include sources");
  assert(result.demand.requiredSourceFileIds.includes(childFileId), "actual-demand metadata must include the active direct child");
  assert(result.demand.missingRequiredSourceFileIds.includes(neededFileId), "actual-demand metadata must report the missing active transitive include");
  assert(!result.demand.missingRequiredSourceFileIds.includes(unusedFileId), "actual-demand metadata must ignore inactive include targets");
}

function testPersistedPreciseSnapshotRoundtripAndInvalidationContract(): void {
  const preprocess = preprocessHlslSourceComposite({
    fileId: "Tests/PersistedSnapshot.hlsl",
    source: CONDITIONAL_VARIANT_SOURCE,
    includeGraph: [],
    externalDefines: ["SHADOWS_SHADOWMASK", "LIGHTMAP_ON"],
    resolveIncludeSource: () => null,
    reachableSourceFingerprint: "Tests/PersistedSnapshot.hlsl:h123",
  });
  const snapshot = serializePrecisePreprocessSnapshot(preprocess);
  const restored = deserializePrecisePreprocessSnapshot(snapshot);
  assert(
    hashPersistedPrecisePreprocessSnapshot(preprocess) === hashPersistedPrecisePreprocessSnapshot(restored),
    "persisted precise preprocess snapshot must round-trip without changing truth",
  );

  const metadata = createPersistedPrecisePreprocessEntryMetadata({
    fileId: "Tests/PersistedSnapshot.hlsl",
    sourceHash: "h-source",
    reachableSourceFingerprint: "Tests/PersistedSnapshot.hlsl:h-source|Tests/Shared.hlsl:h-child",
    externalMacroFingerprint: buildExternalMacroFingerprint(["SHADOWS_SHADOWMASK", "LIGHTMAP_ON"]),
    precisionMode: "precise",
    snapshotSchemaVersion: PRECISE_PREPROCESS_SNAPSHOT_SCHEMA_VERSION,
  }, 100);
  assert(metadata.createdAt === 100 && metadata.lastAccessedAt === 100, "cache metadata timestamps must initialize deterministically");

  const baselineKey = metadata.cacheKey;
  const changedMacroKey = buildPrecisePreprocessCacheKey({
    fileId: metadata.fileId,
    sourceHash: metadata.sourceHash,
    reachableSourceFingerprint: metadata.reachableSourceFingerprint,
    externalMacroFingerprint: buildExternalMacroFingerprint(["SHADOWS_SHADOWMASK"]),
    precisionMode: "precise",
    snapshotSchemaVersion: PRECISE_PREPROCESS_SNAPSHOT_SCHEMA_VERSION,
  });
  const changedSourceKey = buildPrecisePreprocessCacheKey({
    fileId: metadata.fileId,
    sourceHash: "h-source-updated",
    reachableSourceFingerprint: metadata.reachableSourceFingerprint,
    externalMacroFingerprint: metadata.externalMacroFingerprint,
    precisionMode: "precise",
    snapshotSchemaVersion: PRECISE_PREPROCESS_SNAPSHOT_SCHEMA_VERSION,
  });
  const changedSchemaKey = buildPrecisePreprocessCacheKey({
    fileId: metadata.fileId,
    sourceHash: metadata.sourceHash,
    reachableSourceFingerprint: metadata.reachableSourceFingerprint,
    externalMacroFingerprint: metadata.externalMacroFingerprint,
    precisionMode: "precise",
    snapshotSchemaVersion: PRECISE_PREPROCESS_SNAPSHOT_SCHEMA_VERSION + 1,
  });

  assert(baselineKey !== changedMacroKey, "cache key must invalidate on external macro changes");
  assert(baselineKey !== changedSourceKey, "cache key must invalidate on source hash changes");
  assert(baselineKey !== changedSchemaKey, "cache key must invalidate on schema changes");
  assert(isPersistedPrecisePreprocessEligible("Generated/File.hlsl"), "generated file ids should be cache-eligible");
  assert(!isPersistedPrecisePreprocessEligible("virtual:/Assets/Test.hlsl"), "virtual workspace file ids must be cache-ineligible");

  const debugSampleDecision = shouldDebugVerifyPersistedPreciseSnapshot(true, baselineKey);
  assert(typeof debugSampleDecision === "boolean", "debug verification sampler must return a boolean");
}

function testPersistedPreciseSnapshotCorruptionDetection(): void {
  let failed = false;
  try {
    deserializePrecisePreprocessSnapshot({
      activeLines: [1],
      inactiveLines: [2],
      externalDefines: ["FOO"],
      defines: ["FOO"],
      activeDefineTable: [],
      includeDirectives: [],
      hasUnbalancedConditionals: false,
      branchFrames: [],
      lineStates: [],
    });
  } catch {
    failed = true;
  }
  assert(failed, "deserializer must reject malformed snapshots with inconsistent define table state");
}

async function testDownstreamIntegration(): Promise<void> {
  const conditionalDoc = createOpenDocument({
    fileId: "Tests/ConditionalTruth.hlsl",
    source: CONDITIONAL_DIRECTIVE_SOURCE,
    externalMacros: ["PROBE_VOLUMES_L1"],
  });
  const conditionalTokens = await resolveSemanticTokens(conditionalDoc.store, conditionalDoc.doc.fileId);
  const takenElifLine = findLineContaining(CONDITIONAL_DIRECTIVE_SOURCE, "#elif !defined(LIGHTMAP_ON)");
  const lightmapToken = findSemanticToken({
    source: CONDITIONAL_DIRECTIVE_SOURCE,
    tokens: conditionalTokens.tokens,
    line: takenElifLine,
    name: "LIGHTMAP_ON",
  });
  const probeToken = findSemanticToken({
    source: CONDITIONAL_DIRECTIVE_SOURCE,
    tokens: conditionalTokens.tokens,
    line: takenElifLine,
    name: "PROBE_VOLUMES_L1",
  });
  assert(lightmapToken?.tokenType === "macro", "taken #elif should semantic-highlight LIGHTMAP_ON as macro");
  assert(!lightmapToken?.tokenModifiers?.includes("inactive"), "taken #elif LIGHTMAP_ON must not stay inactive");
  assert(probeToken?.tokenType === "macro", "taken #elif should semantic-highlight PROBE_VOLUMES_L1 as macro");
  assert(!probeToken?.tokenModifiers?.includes("inactive"), "taken #elif PROBE_VOLUMES_L1 must not stay inactive");

  const nestedDoc = createOpenDocument({
    fileId: "Tests/NestedDerivedDefines.hlsl",
    source: NESTED_DEFINE_SOURCE,
    externalMacros: ["_MAIN_LIGHT_SHADOWS", "_ADDITIONAL_LIGHT_SHADOWS"],
  });
  assert(
    nestedDoc.doc.preprocess.activeDefineTable.has("MAIN_LIGHT_CALCULATE_SHADOWS"),
    "nested preprocess state must retain derived MAIN_LIGHT_CALCULATE_SHADOWS",
  );
  assert(
    nestedDoc.doc.preprocess.activeDefineTable.has("REQUIRES_VERTEX_SHADOW_COORD_INTERPOLATOR"),
    "nested preprocess state must retain derived REQUIRES_VERTEX_SHADOW_COORD_INTERPOLATOR",
  );
  const nestedTokens = await resolveSemanticTokens(nestedDoc.store, nestedDoc.doc.fileId);
  const derivedUseLine = findLineContaining(NESTED_DEFINE_SOURCE, "#if defined(MAIN_LIGHT_CALCULATE_SHADOWS)");
  const derivedToken = findSemanticToken({
    source: NESTED_DEFINE_SOURCE,
    tokens: nestedTokens.tokens,
    line: derivedUseLine,
    name: "MAIN_LIGHT_CALCULATE_SHADOWS",
  });
  assert(derivedToken?.tokenType === "macro", "derived macro usage should semantic-highlight as macro");
  assert(!derivedToken?.tokenModifiers?.includes("inactive"), "derived macro usage line must stay active when branch is taken");

  const variantDoc = createOpenDocument({
    fileId: "Tests/ConditionalVariantSelection.hlsl",
    source: CONDITIONAL_VARIANT_SOURCE,
    externalMacros: ["SHADOWS_SHADOWMASK", "LIGHTMAP_ON"],
  });
  const diagnostics = provideDiagnostics(variantDoc.store, variantDoc.doc.fileId);
  const sampleShadowmaskCallError = diagnostics.find((item) => (
    item.code === "SEMANTIC_UNDEFINED_FUNCTION" && item.message.includes("SAMPLE_SHADOWMASK")
  ));
  assert(!sampleShadowmaskCallError, "derived SAMPLE_SHADOWMASK macro call must not report undefined function");

  const childFileId = "Tests/Helper.hlsl";
  const parentFileId = "Tests/IncludeSensitive.hlsl";
  const includeGraph = [createIncludeEdge(parentFileId, childFileId, 1, "Helper.hlsl")];
  const store = new IndexStore();
  store.configure(createConfig({
    files: [
      { fileId: parentFileId, language: "hlsl", lineCount: INCLUDE_SENSITIVE_UNKNOWN_PARENT_SOURCE.split("\n").length },
      { fileId: childFileId, language: "hlsl", lineCount: INCLUDE_SENSITIVE_UNKNOWN_CHILD_SOURCE.split("\n").length },
    ],
    includeGraph,
  }));
  const doc = parseDocument({
    fileId: parentFileId,
    language: "hlsl",
    source: INCLUDE_SENSITIVE_UNKNOWN_PARENT_SOURCE,
    version: 1,
    includeGraph,
    externalDefines: store.getExternalMacros(),
  });
  store.setDocument(doc);
  const unknownTokens = await resolveSemanticTokens(store, parentFileId);
  const unknownIfLine = findLineContaining(INCLUDE_SENSITIVE_UNKNOWN_PARENT_SOURCE, "#if !defined(X)");
  const unknownMacroToken = findSemanticToken({
    source: INCLUDE_SENSITIVE_UNKNOWN_PARENT_SOURCE,
    tokens: unknownTokens.tokens,
    line: unknownIfLine,
    name: "X",
  });
  assert(unknownMacroToken?.tokenType === "macro", "unknown include-sensitive directive macro should still semantic-highlight as macro");
  assert(!unknownMacroToken?.tokenModifiers?.includes("inactive"), "unknown include-sensitive directive macro must stay neutral instead of inactive-dimmed");
}

async function main(): Promise<void> {
  testLitPresetContract();
  testLegacyExternalMacroAliasNormalization();
  testConditionalDirectiveLineTruth();
  testUnsupportedIfOperatorsFallbackActive();
  testNestedDerivedDefinePropagation();
  testConditionalVariantSelection();
  testFastLocalPrecisionModeDoesNotPropagateIncludeDerivedDefines();
  testFastIncludeSensitiveConditionalsStayUnknown();
  testUnknownBranchDoesNotLeakDefines();
  await testIncludeAwareDerivedDefineTruth();
  await testPreciseIncludeSensitiveConditionalResolvesDeterministically();
  await testSemanticTokensPreserveTypePositionStructClassification();
  await testSemanticTokensHybridAggressiveStructAndMacroHighlighting();
  await testMergedSemanticContextSupportsOverlayAndDiagnostics();
  testDiagnosticsStayQuietOnDeclarationsAndSemantics();
  testIncludeAwareConditionalVariantSelection();
  testCompositeCycleSafety();
  testCompositeActualDemandMetadataTracksOnlyRequiredIncludes();
  testPersistedPreciseSnapshotRoundtripAndInvalidationContract();
  testPersistedPreciseSnapshotCorruptionDetection();
  await testDownstreamIntegration();
  process.stdout.write("[check-intellisense-preprocess] ok scenarios=21\n");
}

void main().catch((error) => {
  process.stderr.write(`[check-intellisense-preprocess] error: ${String(error?.stack ?? error)}\n`);
  process.exitCode = 1;
});
