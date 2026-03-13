import type { ViewerV2AnalysisContextOverlay, ViewerV2BlockMapEntry } from "../../src/scripts/shader-viewer-v2/types";
import {
  buildAnalysisBridgeOverlaySignature,
  extractBlockMacroBuckets,
  extractBlockMacros,
} from "../../src/scripts/shader-viewer-v2/bootstrap/analysis-context-bridge-derive";

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) {
    throw new Error(message);
  }
}

function createEmbeddedBlock(source: string): ViewerV2BlockMapEntry {
  const lineCount = String(source || "").replace(/\r\n/g, "\n").split("\n").length;
  return {
    blockId: "test:block",
    kind: "embedded-hlsl",
    hostStartLine: 1,
    hostEndLine: lineCount,
    contentStartLine: 1,
    contentEndLine: lineCount,
    startKeyword: "HLSLPROGRAM",
    endKeyword: "ENDHLSL",
  };
}

function assertIncludesAll(values: readonly string[], expected: readonly string[], message: string): void {
  const actual = new Set(values);
  for (const item of expected) {
    assert(actual.has(item), `${message}: missing ${item}`);
  }
}

function assertExcludesAll(values: readonly string[], unexpected: readonly string[], message: string): void {
  const actual = new Set(values);
  for (const item of unexpected) {
    assert(!actual.has(item), `${message}: unexpected ${item}`);
  }
}

function testBridgeVariantKeywordsStayOutOfActiveMacros(): void {
  const source = [
    "#pragma multi_compile _ _MAIN_LIGHT_SHADOWS _MAIN_LIGHT_SHADOWS_CASCADE",
    "#pragma shader_feature_local _NORMALMAP",
    "#define REAL_BRIDGE_DEFINE",
    '#include_with_pragmas "Packages/com.unity.render-pipelines.universal/ShaderLibrary/RenderingLayers.hlsl"',
  ].join("\n");
  const block = createEmbeddedBlock(source);
  const buckets = extractBlockMacroBuckets(source, block);

  assertIncludesAll(
    buckets.variantKeywordMacros,
    ["_MAIN_LIGHT_SHADOWS", "_MAIN_LIGHT_SHADOWS_CASCADE", "_NORMALMAP"],
    "bridge bucket extraction should still classify pass variant keywords",
  );
  assertIncludesAll(
    buckets.definedMacros,
    ["REAL_BRIDGE_DEFINE"],
    "bridge bucket extraction should preserve real local defines",
  );
  assertIncludesAll(
    buckets.helperDerivedMacros,
    ["_LIGHT_LAYERS", "_WRITE_RENDERING_LAYERS", "_DECAL_LAYERS"],
    "bridge bucket extraction should preserve include_with_pragmas helper macros",
  );

  const activeMacros = extractBlockMacros(source, block);
  assertIncludesAll(
    activeMacros,
    ["REAL_BRIDGE_DEFINE", "_LIGHT_LAYERS", "_WRITE_RENDERING_LAYERS", "_DECAL_LAYERS"],
    "bridge active macros should preserve real defines plus helper-derived macros",
  );
  assertExcludesAll(
    activeMacros,
    ["_MAIN_LIGHT_SHADOWS", "_MAIN_LIGHT_SHADOWS_CASCADE", "_NORMALMAP"],
    "bridge active macros must not treat pass variant keywords as active defines",
  );

  const overlay: ViewerV2AnalysisContextOverlay = {
    hostContext: null,
    extraReachableFileIds: [],
    extraMacros: activeMacros,
  };
  const signature = buildAnalysisBridgeOverlaySignature(overlay);
  assert(signature.includes("REAL_BRIDGE_DEFINE"), "overlay signature should include active bridge defines");
  assert(!signature.includes("_MAIN_LIGHT_SHADOWS"), "overlay signature must exclude host-pass variant keywords");
}

function main(): void {
  testBridgeVariantKeywordsStayOutOfActiveMacros();
}

main();
