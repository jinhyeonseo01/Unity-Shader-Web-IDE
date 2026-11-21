import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { WorkspaceAnalyzer } from "../../src/analysis-core/unit/workspace-analyzer";

const DIRS: Record<string, string> = {
  "<URP_CONFIG>": "Packages/com.unity.render-pipelines.universal-config",
  "<URP>": "Packages/com.unity.render-pipelines.universal",
  "<CORE>": "Packages/com.unity.render-pipelines.core",
};
let fetches = 0;
const fetchSource = async (fileId: string) => {
  fetches += 1;
  const alias = Object.keys(DIRS).find((a) => fileId.startsWith(`${a}/`));
  if (!alias) return null;
  const abs = path.join(process.cwd(), DIRS[alias], fileId.slice(alias.length + 1));
  return fs.existsSync(abs) ? fs.readFileSync(abs, "utf8") : null;
};

const SHADER = [
  'Shader "Custom/MyLit"',
  "{",
  "    SubShader",
  "    {",
  "        Pass",
  "        {",
  '            Name "Forward"',
  "            HLSLPROGRAM",
  "            #pragma vertex vert",
  "            #pragma fragment frag",
  '            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"',
  '            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Lighting.hlsl"',
  "            struct Attributes { float4 positionOS : POSITION; };",
  "            float4 vert(Attributes input) : SV_POSITION { return TransformObjectToHClip(input.positionOS.xyz); }",
  "            half4 frag() : SV_Target { Light light = GetMainLight(); return half4(light.color, 1); }",
  "            ENDHLSL",
  "        }",
  "    }",
  "}",
].join("\n");

test("workspace .shader: include closure fetched on demand, cross-file navigation", async () => {
  const analyzer = new WorkspaceAnalyzer({ fetchSource });
  analyzer.setDocument("<WS>/MyLit.shader", SHADER);
  const analyzed = await analyzer.analyze("<WS>/MyLit.shader", 14);
  assert.ok(analyzed, "analysis failed");
  assert.equal(analyzed!.passName, "Forward");
  assert.ok(analyzed!.rounds >= 2, `rounds ${analyzed!.rounds}`);
  const s = analyzed!.services;
  const lines = SHADER.split("\n");
  const offset = (line: number, word: string) => lines.slice(0, line - 1).reduce((n, l) => n + l.length + 1, 0) + lines[line - 1].indexOf(word) + 1;
  const where = (loc: { fileId: string; start: number }) => loc.fileId;
  assert.deepEqual(s.definition("<WS>/MyLit.shader", offset(14, "TransformObjectToHClip")).map(where), ["<CORE>/ShaderLibrary/SpaceTransforms.hlsl"]);
  assert.deepEqual(s.definition("<WS>/MyLit.shader", offset(15, "GetMainLight")).map(where), ["<URP>/ShaderLibrary/RealtimeLights.hlsl"]);
  assert.deepEqual(s.definition("<WS>/MyLit.shader", offset(14, "positionOS")).map(where), ["<WS>/MyLit.shader"]);
  assert.equal(s.hover("<WS>/MyLit.shader", offset(15, "color"))?.title.startsWith("half3 color"), true);
});

test("workspace edits re-analyze from the live text", async () => {
  const analyzer = new WorkspaceAnalyzer({ fetchSource });
  analyzer.setDocument("<WS>/Helper.hlsl", "#define SCALE 2\nfloat Twice(float x) { return x * SCALE; }\nfloat y = Twice(1);\n");
  let a = await analyzer.analyze("<WS>/Helper.hlsl");
  assert.equal(a!.services.hover("<WS>/Helper.hlsl", "#define SCALE 2\nfloat Twice(float x) { return x * SCALE; }\nfloat y = ".length + 1)?.title, "float Twice(float)");
  analyzer.setDocument("<WS>/Helper.hlsl", "half Twice(half x) { return x; }\nhalf y = Twice(1);\n");
  a = await analyzer.analyze("<WS>/Helper.hlsl");
  assert.equal(a!.services.hover("<WS>/Helper.hlsl", "half Twice(half x) { return x; }\nhalf y = ".length + 1)?.title, "half Twice(half)");
});
