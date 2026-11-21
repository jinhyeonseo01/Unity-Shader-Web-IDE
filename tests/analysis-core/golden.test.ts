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

// Lit ForwardLit, d3d, fragment, default profile: preprocess + parse + bind.
const litForward = (() => {
  const unit = preprocessUnityPass({
    file: load("<URP>/Shaders/Lit.shader")!, subShaderIndex: 0, passIndex: 0, platform: "d3d", stage: "fragment", keywords: [],
    resolveInclude: createIncludeResolver({ exists: (id) => load(id) !== null }), loadFile: load,
  })!;
  const ast = parseHlsl(unit.result.tokens);
  const bound = bindUnit(ast, unit.result.tokens);
  const macros = bindMacros(unit.result);
  return { tokens: unit.result.tokens, bound, macros };
})();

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

const GOLDEN: Array<{ name: string; input: string; expected: string }> = [
  { name: "struct field", input: "inputData.positionWS", expected: "<URP>/ShaderLibrary/Input.hlsl InputData.positionWS" },
  { name: "semantic field", input: "input.positionOS (Attributes, : POSITION)", expected: "the pass file's Attributes field" },
  { name: "overload by arity", input: "GetMainLight(shadowCoord)", expected: "<URP>/ShaderLibrary/RealtimeLights.hlsl:121 (single)" },
  { name: "overload by variant", input: "DistanceAttenuation(...) call", expected: "default profile -> RealtimeLights.hlsl:58; UNITY_PLATFORM_META_QUEST -> :56" },
  { name: "real alias", input: "hover on a real3 variable", expected: "half3 (Common.hlsl:158, mobile) or float3 (:178, desktop)" },
  { name: "object method", input: "hover on _BaseMap.Sample(...)", expected: "float4 Texture2D<float4>::Sample(SamplerState, float2)" },
  { name: "swizzle type", input: "color.rgb", expected: "half3 / float3 from the base type" },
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
