// Golden cases for go-to-definition / hover / variant behaviour (plan §6.1).
// All cases are real assertions now; the "other variant" notice is covered
// in services.test.ts. Line numbers refer to Unity 6000.6.11f1 / URP·Core 17.6.0.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { SourceFile } from "../../src/analysis-core/text/source-file";
import { createIncludeResolver, PACKAGE_SOURCE_DIRS } from "../../src/analysis-core/preprocess/include-resolver";
import { preprocessUnityPass, UNITY_PLATFORM_IDS, unityPlatformSource } from "../../src/analysis-core/unit/unity-pass-unit";
import { parseHlsl } from "../../src/analysis-core/hlsl/parser";
import { bindMacros, bindUnit, tokenLocation } from "../../src/analysis-core/bind/binder";
import { defaultSelection, enabledKeywords, parseKeywordGroups, withKeyword } from "../../src/analysis-core/profile/build-profile";

const DIRS = PACKAGE_SOURCE_DIRS;
const files = new Map<string, SourceFile | null>();
const load = (id: string): SourceFile | null => {
  if (files.has(id)) return files.get(id)!;
  const alias = Object.keys(DIRS).find((a) => id.startsWith(`${a}/`));
  const abs = alias ? path.join(process.cwd(), DIRS[alias], id.slice(alias.length + 1)) : "";
  const file = alias && fs.existsSync(abs) ? new SourceFile(id, fs.readFileSync(abs, "utf8")) : null;
  files.set(id, file);
  return file;
};

// Lit ForwardLit, fragment, default profile: preprocess + parse + bind.
const analyzeLitForward = (platform: string, extraDefines: Record<string, string> = {}) => {
  const unit = preprocessUnityPass({
    file: load("<URP>/Shaders/Lit.shader")!, subShaderIndex: 0, passIndex: 0, platform, stage: "fragment", keywords: [], extraDefines,
    resolveInclude: createIncludeResolver({ exists: (id) => load(id) !== null }), loadFile: load,
  })!;
  const ast = parseHlsl(unit.result.tokens);
  const bound = bindUnit(ast, unit.result.tokens);
  const macros = bindMacros(unit.result);
  return { tokens: unit.result.tokens, bound, macros, result: unit.result };
};
const litForward = analyzeLitForward("d3d");
const litForwardMobile = analyzeLitForward("gles3");

const isInactive = (unit: ReturnType<typeof analyzeLitForward>, fileId: string, line: number) =>
  (unit.result.inactiveRanges.get(fileId) ?? []).some((r) => line >= r.startLine && line <= r.endLine);

const where = (loc: { fileId: string; start: number }) => `${loc.fileId}:${load(loc.fileId)!.lineOf(loc.start)}`;

// Occurrence of identifier `name` spelled on fileId:line (role filter optional).
function occurrenceAt(unit: ReturnType<typeof analyzeLitForward>, fileId: string, line: number, name: string, role?: string) {
  return unit.bound.occurrences.find((o) => {
    const t = unit.tokens[o.token];
    return (role ? o.role === role : o.role !== "decl") && t.text === name && t.fileId === fileId && load(fileId)!.lineOf(t.start) === line;
  });
}

// Go-to-definition at the first identifier `name` spelled on `fileId:line`.
function definitionAt(fileId: string, line: number, name: string): string | null {
  const { tokens, bound } = litForward;
  const occurrence = bound.occurrences.find((o) => {
    const t = tokens[o.token];
    return o.role !== "decl" && t.text === name && t.fileId === fileId && load(fileId)!.lineOf(t.start) === line;
  });
  if (!occurrence) return null;
  const symbol = bound.symbols.get(occurrence.symbolId)!;
  return `${symbol.location.fileId}:${load(symbol.location.fileId)!.lineOf(symbol.location.start)}`;
}

test("golden: function call -> definition (InitializeStandardLitSurfaceData)", () => {
  const callLine = load("<URP>/Shaders/LitForwardPass.hlsl")!.text.split(/\n/).findIndex((l) => l.includes("InitializeStandardLitSurfaceData(")) + 1;
  assert.equal(definitionAt("<URP>/Shaders/LitForwardPass.hlsl", callLine, "InitializeStandardLitSurfaceData"), "<URP>/Shaders/LitInput.hlsl:248");
});

test("golden: texture declared by macro (_BaseMap -> TEXTURE2D(_BaseMap))", () => {
  assert.equal(definitionAt("<URP>/Shaders/LitInput.hlsl", 250, "_BaseMap"), "<URP>/ShaderLibrary/SurfaceInput.hlsl:10");
  void tokenLocation;
});

test("golden: macro name -> its #define (TEXTURE2D_ARGS)", () => {
  const { macros } = litForward;
  const file = load("<URP>/Shaders/LitInput.hlsl")!;
  const use = macros.occurrences.find((o) => o.role === "use" && o.location.fileId === file.fileId && file.lineOf(o.location.start) === 250
    && file.text.slice(o.location.start, o.location.end) === "TEXTURE2D_ARGS");
  assert.ok(use?.symbolId, "TEXTURE2D_ARGS use not found");
  const def = macros.symbols.get(use!.symbolId!)!;
  const defFile = load(def.location.fileId)!;
  assert.ok(defFile.lineText(defFile.lineOf(def.location.start)).replace(/\s+/g, " ").startsWith("#define TEXTURE2D_ARGS("));
});

test("golden: struct field (inputData.positionWS -> InputData.positionWS)", () => {
  const o = occurrenceAt(litForward, "<URP>/Shaders/LitForwardPass.hlsl", 79, "positionWS", "write");
  assert.ok(o, "member occurrence not bound");
  const field = litForward.bound.symbols.get(o!.symbolId)!;
  assert.equal(field.kind, "field");
  assert.equal(where(field.location), "<URP>/ShaderLibrary/Input.hlsl:45");
});

test("golden: semantic field (input.positionOS -> Attributes.positionOS : POSITION)", () => {
  const o = occurrenceAt(litForward, "<URP>/Shaders/LitForwardPass.hlsl", 168, "positionOS");
  assert.ok(o, "member occurrence not bound");
  assert.equal(where(litForward.bound.symbols.get(o!.symbolId)!.location), "<URP>/Shaders/LitForwardPass.hlsl:23");
});

test("golden: overloads by arity/types (GetMainLight)", () => {
  const target = (file: string, line: number) => {
    const o = occurrenceAt(litForward, file, line, "GetMainLight", "call");
    return o ? where(litForward.bound.symbols.get(o.symbolId)!.location) : null;
  };
  assert.equal(target("<URP>/ShaderLibrary/RealtimeLights.hlsl", 123), "<URP>/ShaderLibrary/RealtimeLights.hlsl:100"); // GetMainLight()
  assert.equal(target("<URP>/ShaderLibrary/RealtimeLights.hlsl", 143), "<URP>/ShaderLibrary/RealtimeLights.hlsl:128"); // (float4, float3, half4)
  assert.equal(target("<URP>/ShaderLibrary/Lighting.hlsl", 336), "<URP>/ShaderLibrary/RealtimeLights.hlsl:141"); // (InputData, half4, AmbientOcclusionFactor)
});

test("golden: swizzle type (albedoAlpha.a is half)", () => {
  const { tokens, bound } = litForward;
  const file = load("<URP>/Shaders/LitInput.hlsl")!;
  const entry = [...bound.tokenTypes].find(([i]) => tokens[i].text === "a" && tokens[i].fileId === file.fileId && file.lineOf(tokens[i].start) === 251);
  assert.equal(entry?.[1].key, "half");
});

test("golden: object method (SAMPLE_TEXTURE2D -> Texture2D.SampleBias returns float4)", () => {
  // URP 17.6 maps SAMPLE_TEXTURE2D to SampleBias(sampler, uv, _GlobalMipBias.x)
  const { tokens, bound } = litForward;
  const entry = [...bound.tokenTypes].find(([i]) => tokens[i].text === "SampleBias" && tokens[i].expansion?.fileId === "<URP>/ShaderLibrary/SurfaceInput.hlsl");
  assert.equal(entry?.[1].key, "float4");
});

test("golden: real alias follows the platform (real3 v2 in CommonLighting.hlsl)", () => {
  const typeOf = (unit: ReturnType<typeof analyzeLitForward>) => {
    const o = occurrenceAt(unit, "<CORE>/ShaderLibrary/CommonLighting.hlsl", 21, "v2", "decl");
    return o ? unit.bound.symbols.get(o.symbolId)!.type.key : null;
  };
  assert.equal(typeOf(litForward), "float3"); // desktop: REAL_IS_HALF 0
  // mobile: REAL_IS_HALF 1 -> real = half, and Common.hlsl:142 maps half to min16float
  assert.equal(typeOf(analyzeLitForward("gles3")), "min16float3");
});

test("golden: include literal -> target file", () => {
  const inc = litForward.result.includes.find((i) => i.fromFileId === "<URP>/Shaders/LitForwardPass.hlsl" && i.line === 5);
  assert.equal(inc?.literal, "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Lighting.hlsl");
  assert.equal(inc?.targetFileId, "<URP>/ShaderLibrary/Lighting.hlsl");
});

test("golden: REAL_IS_HALF branch per platform (Common.hlsl:140)", () => {
  assert.equal(isInactive(litForward, "<CORE>/ShaderLibrary/Common.hlsl", 141), true); // d3d: REAL_IS_HALF 0
  assert.equal(isInactive(litForwardMobile, "<CORE>/ShaderLibrary/Common.hlsl", 141), false); // gles3: REAL_IS_HALF 1
});

test("golden: #if comparisons use macro values (Input.hlsl:29 MAX_VISIBLE_LIGHTS <= 16)", () => {
  // desktop: MAX_VISIBLE_LIGHTS = 256; Android GLES3 (SHADER_API_MOBILE + SHADER_API_GLES30, measured): 16;
  // other mobile (Vulkan Android): 32
  const vulkanAndroid = analyzeLitForward("vulkan-android");
  assert.equal(isInactive(litForward, "<URP>/ShaderLibrary/Input.hlsl", 30), true);
  assert.equal(isInactive(litForwardMobile, "<URP>/ShaderLibrary/Input.hlsl", 30), false);
  assert.equal(isInactive(vulkanAndroid, "<URP>/ShaderLibrary/Input.hlsl", 30), true);
  assert.equal(isInactive(litForward, "<URP>/ShaderLibrary/Input.hlsl", 34), true); // #elif <= 32
  assert.equal(isInactive(litForwardMobile, "<URP>/ShaderLibrary/Input.hlsl", 34), true);
  assert.equal(isInactive(vulkanAndroid, "<URP>/ShaderLibrary/Input.hlsl", 34), false);
});

test("golden: inactive branch and overload by variant (DistanceAttenuation, UNITY_PLATFORM_META_QUEST)", () => {
  const file = "<URP>/ShaderLibrary/RealtimeLights.hlsl";
  const target = (unit: ReturnType<typeof analyzeLitForward>, line: number) => {
    const o = occurrenceAt(unit, file, line, "DistanceAttenuation", "call");
    return o ? where(unit.bound.symbols.get(o.symbolId)!.location) : null;
  };
  // default profile: the Quest call (line 181) sits in an inactive branch and binds nothing
  assert.equal(isInactive(litForward, file, 181), true);
  assert.equal(target(litForward, 181), null);
  assert.equal(target(litForward, 184), `${file}:58`);
  const quest = analyzeLitForward("vulkan-quest");
  assert.equal(target(quest, 181), `${file}:56`);
  assert.equal(target(quest, 184), null);
});

test("golden: every platform (measured and inferred) preprocesses and parses Lit ForwardLit cleanly", () => {
  for (const platform of UNITY_PLATFORM_IDS) {
    const unit = analyzeLitForward(platform);
    assert.deepEqual(unit.result.diagnostics.map((d) => d.message), [], `${platform} (${unityPlatformSource(platform)}) preprocess`);
    assert.equal(parseHlsl(unit.result.tokens).errors.length, 0, `${platform} parse`);
  }
  // Consoles: Core's Common.hlsl includes a licensed API header; Core's D3D11.hlsl stands in.
  const ps5 = analyzeLitForward("ps5");
  assert.ok(ps5.result.includes.some((i) => i.literal === "UnityPlatforms/PS5/ShaderLibrary/API/PSSL.hlsl" && i.targetFileId === "<CORE>/ShaderLibrary/API/D3D11.hlsl"), "ps5 reads the D3D11.hlsl stand-in");
  assert.equal(isInactive(ps5, "<CORE>/ShaderLibrary/Common.hlsl", 225), true); // the SHADER_API_D3D11 branch is skipped
});

test("golden: keyword group exclusivity on real Lit pragmas", () => {
  const groups = parseKeywordGroups(litForward.result.pragmas);
  let selection = defaultSelection(groups);
  selection = withKeyword(groups, selection, "_MAIN_LIGHT_SHADOWS");
  selection = withKeyword(groups, selection, "_MAIN_LIGHT_SHADOWS_CASCADE");
  const enabled = enabledKeywords(groups, selection);
  assert.ok(enabled.includes("_MAIN_LIGHT_SHADOWS_CASCADE"));
  assert.ok(!enabled.includes("_MAIN_LIGHT_SHADOWS"));
});

const GOLDEN: Array<{ name: string; input: string; expected: string }> = [
];

for (const g of GOLDEN) {
  test.todo(`golden: ${g.name} — ${g.input} => ${g.expected}`);
}
