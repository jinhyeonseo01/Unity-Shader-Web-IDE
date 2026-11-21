// Golden cases for go-to-definition / hover / variant behaviour (plan §6.1).
// Phase 3 turns each `todo` into a real assertion against the binder and
// type checker. Line numbers refer to Unity 6000.6.8f1 / URP·Core 17.6.0.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { SourceFile } from "../../src/analysis-core/text/source-file";
import { createIncludeResolver } from "../../src/analysis-core/preprocess/include-resolver";
import { preprocessUnityPass } from "../../src/analysis-core/unit/unity-pass-unit";
import { parseHlsl } from "../../src/analysis-core/hlsl/parser";
import { bindMacros, bindUnit, tokenLocation } from "../../src/analysis-core/bind/binder";

const DIRS: Record<string, string> = {
  "<URP_CONFIG>": "Packages/com.unity.render-pipelines.universal-config",
  "<URP>": "Packages/com.unity.render-pipelines.universal",
  "<CORE>": "Packages/com.unity.render-pipelines.core",
};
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
const analyzeLitForward = (platform: "d3d" | "gles3") => {
  const unit = preprocessUnityPass({
    file: load("<URP>/Shaders/Lit.shader")!, subShaderIndex: 0, passIndex: 0, platform, stage: "fragment", keywords: [],
    resolveInclude: createIncludeResolver({ exists: (id) => load(id) !== null }), loadFile: load,
  })!;
  const ast = parseHlsl(unit.result.tokens);
  const bound = bindUnit(ast, unit.result.tokens);
  const macros = bindMacros(unit.result);
  return { tokens: unit.result.tokens, bound, macros };
};
const litForward = analyzeLitForward("d3d");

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

const GOLDEN: Array<{ name: string; input: string; expected: string }> = [
  { name: "overload by variant", input: "DistanceAttenuation(...) call", expected: "default profile -> RealtimeLights.hlsl:58; UNITY_PLATFORM_META_QUEST -> :56" },
  { name: "include literal", input: '#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"', expected: "<URP>/ShaderLibrary/Core.hlsl" },
  { name: "inactive branch", input: "identifier inside an inactive branch", expected: "dimmed; definition only under a profile that enables the branch" },
  { name: "REAL_IS_HALF desktop", input: "Common.hlsl:140 #if REAL_IS_HALF (d3d)", expected: "inactive; real -> float (Common.hlsl:178)" },
  { name: "REAL_IS_HALF mobile", input: "Common.hlsl:140 #if REAL_IS_HALF (gles3)", expected: "active; real -> half (Common.hlsl:158)" },
  { name: "SHADERPASS comparison", input: "#if (SHADERPASS == SHADERPASS_MOTION_VECTORS ...)", expected: "decided by the pass's #define SHADERPASS" },
  { name: "keyword group exclusivity", input: "multi_compile _ A B", expected: "A and B never enabled together; '_' disables both" },
  { name: "other variant", input: "go to a definition that exists only in another variant", expected: "'defined in another variant' notice with the required keywords" },
];

for (const g of GOLDEN) {
  test.todo(`golden: ${g.name} — ${g.input} => ${g.expected}`);
}
