import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { WorkspaceAnalyzer } from "../../src/analysis-core/unit/workspace-analyzer";
import { PACKAGE_SOURCE_DIRS as DIRS } from "../../src/analysis-core/preprocess/include-resolver";
import { signatureHelp, type SignatureHelp } from "../../src/analysis-core/services/signature-help";

const fetchSource = async (fileId: string) => {
  const alias = Object.keys(DIRS).find((a) => fileId.startsWith(`${a}/`));
  if (!alias) return null;
  const abs = path.join(process.cwd(), DIRS[alias], fileId.slice(alias.length + 1));
  return fs.existsSync(abs) ? fs.readFileSync(abs, "utf8") : null;
};

const FILE = "<WS>/Sig.hlsl";

// Signature help where `|` stands in the text (the marker is removed).
async function helpAt(source: string): Promise<SignatureHelp | null> {
  const offset = source.indexOf("|");
  assert.ok(offset >= 0, "no cursor marker");
  const text = source.slice(0, offset) + source.slice(offset + 1);
  const analyzer = new WorkspaceAnalyzer({ fetchSource });
  analyzer.setDocument(FILE, text);
  const line = text.slice(0, offset).split("\n").length;
  const analyzed = await analyzer.analyze(FILE, line);
  assert.ok(analyzed, "analysis failed");
  return signatureHelp(analyzed!.services, FILE, offset);
}

const shown = (help: SignatureHelp, k = help.activeSignature) => {
  const sig = help.signatures[k];
  return { label: sig.label, params: sig.parameters.map(([a, b]) => sig.label.slice(a, b)) };
};

test("signature help: parameter names, modifiers, defaults and array sizes", async () => {
  const help = await helpAt([
    "float Blend(inout float3 color, const float weights[4], float scale = 1.0) { return scale; }",
    "void F() { float3 c; float w[4]; Blend(c, |) }",
  ].join("\n"));
  assert.ok(help);
  assert.deepEqual(shown(help!), {
    label: "float Blend(inout float3 color, const float weights[4], float scale = 1.0)",
    params: ["inout float3 color", "const float weights[4]", "float scale = 1.0"],
  });
  assert.equal(help!.activeParameter, 1);
});

test("signature help: same-looking parameters get separate ranges", async () => {
  const help = await helpAt([
    "float Mix(float, float) { return 0; }",
    "void F() { Mix(1, |) }",
  ].join("\n"));
  const sig = help!.signatures[0];
  assert.equal(sig.label, "float Mix(float, float)");
  assert.deepEqual(sig.parameters, [[10, 15], [17, 22]]);
  assert.equal(help!.activeParameter, 1);
});

test("signature help: commas and parentheses in comments and strings do not count", async () => {
  const help = await helpAt([
    "float Pick(float a, float b, float c) { return a; }",
    "void F() { Pick(1, /* (x, y) */ 2 // , )\n , |) }",
  ].join("\n"));
  assert.equal(help!.activeParameter, 2);
  assert.equal(shown(help!).label, "float Pick(float a, float b, float c)");
});

test("signature help: nested calls and the overload that fits the typed arguments", async () => {
  const help = await helpAt([
    "float Tone(float x, float k) { return x; }",
    "float3 Tone(float3 x, float k) { return x; }",
    "void F() { float3 v; Tone(v, max(1, 2), |) }",
  ].join("\n"));
  // Two arguments of a two-parameter function typed: the cursor is past them (no overload has a third).
  assert.equal(help!.activeParameter, 2);
  const second = await helpAt([
    "float Tone(float x, float k) { return x; }",
    "float3 Tone(float3 x, float k) { return x; }",
    "void F() { float3 v; Tone(v, max(1, |)) }",
  ].join("\n"));
  // Inside max(...): max is an intrinsic with no declared overloads here.
  assert.equal(second, null);
  const third = await helpAt([
    "float Tone(float x, float k) { return x; }",
    "float3 Tone(float3 x, float k) { return x; }",
    "void F() { float3 v; Tone(v, |) }",
  ].join("\n"));
  assert.equal(shown(third!).label, "float3 Tone(float3 x, float k)");
});

test("signature help: nothing outside a call, in an index, or on a directive line", async () => {
  assert.equal(await helpAt("float G(float a) { return a; }\nvoid F() { G(1); | }"), null);
  assert.equal(await helpAt("float G(float a) { return a; }\nvoid F() { float w[4]; G(w[|]) }"), null);
  assert.equal(await helpAt("float G(float a) { return a; }\n#if defined(G|\n#endif"), null);
});
