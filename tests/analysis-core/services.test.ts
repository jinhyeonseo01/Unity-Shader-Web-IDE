import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { SourceFile } from "../../src/analysis-core/text/source-file";
import { createIncludeResolver, PACKAGE_SOURCE_DIRS } from "../../src/analysis-core/preprocess/include-resolver";
import { preprocessUnityPass } from "../../src/analysis-core/unit/unity-pass-unit";
import { UnitServices } from "../../src/analysis-core/services/services";
import { preprocess } from "../../src/analysis-core/preprocess/preprocessor";
import { fileViewFromUnits } from "../../src/analysis-core/services/file-view";

const DIRS = PACKAGE_SOURCE_DIRS;
const cache = new Map<string, SourceFile | null>();
const load = (id: string): SourceFile | null => {
  if (cache.has(id)) return cache.get(id)!;
  const alias = Object.keys(DIRS).find((a) => id.startsWith(`${a}/`));
  const abs = alias ? path.join(process.cwd(), DIRS[alias], id.slice(alias.length + 1)) : "";
  const file = alias && fs.existsSync(abs) ? new SourceFile(id, fs.readFileSync(abs, "utf8")) : null;
  cache.set(id, file);
  return file;
};

const unit = preprocessUnityPass({
  file: load("<URP>/Shaders/Lit.shader")!, subShaderIndex: 0, passIndex: 0, platform: "d3d", stage: "fragment", keywords: [],
  resolveInclude: createIncludeResolver({ exists: (id) => load(id) !== null }), loadFile: load,
})!;
const services = UnitServices.analyze(unit.result);

// Offset of the n-th occurrence of `word` on `line` of `fileId`.
const at = (fileId: string, line: number, word: string) => {
  const file = load(fileId)!;
  const col = file.lineText(line).indexOf(word);
  assert.ok(col >= 0, `${word} not on ${fileId}:${line}`);
  return file.lineStartOffset(line) + col + 1;
};
const where = (loc: { fileId: string; start: number }) => `${loc.fileId}:${load(loc.fileId)!.lineOf(loc.start)}`;

test("services: definition at a source position (function, macro-declared texture, macro name)", () => {
  const lit = "<URP>/Shaders/LitInput.hlsl";
  assert.deepEqual(services.definition(lit, at(lit, 250, "_BaseMap")).map(where), ["<URP>/ShaderLibrary/SurfaceInput.hlsl:10"]);
  assert.deepEqual(services.definition(lit, at(lit, 250, "SampleAlbedoAlpha")).map(where), ["<URP>/ShaderLibrary/SurfaceInput.hlsl:34"]);
  const def = services.definition(lit, at(lit, 250, "TEXTURE2D_ARGS")).map(where)[0];
  assert.match(def, /<CORE>\/ShaderLibrary\/API\/D3D11\.hlsl:\d+/);
});

test("services: references collect declaration and uses across files", () => {
  const refs = services.references("<URP>/ShaderLibrary/SurfaceInput.hlsl", at("<URP>/ShaderLibrary/SurfaceInput.hlsl", 10, "_BaseMap")).map(where);
  assert.ok(refs.includes("<URP>/ShaderLibrary/SurfaceInput.hlsl:10"));
  assert.ok(refs.includes("<URP>/Shaders/LitInput.hlsl:250"));
});

test("services: hover shows the resolved overload signature and value types", () => {
  const lighting = "<URP>/ShaderLibrary/Lighting.hlsl";
  const main = services.hover(lighting, at(lighting, 336, "GetMainLight"));
  assert.equal(main?.title, "Light GetMainLight(InputData inputData, half4 shadowMask, AmbientOcclusionFactor aoFactor)");
  // Every overload in the unit, the hovered one marked.
  assert.equal(main?.overloads?.length, 4);
  assert.equal(main?.overloads?.[main.overloadIndex!]?.title, main?.title);
  // The types in the title, struct names included, which hover colors as types.
  const typesOf = (h: { title: string; titleTypes: Array<[number, number]> } | null | undefined) => h?.titleTypes.map(([start, length]) => h.title.slice(start, start + length));
  assert.deepEqual(typesOf(main), ["Light", "InputData", "half4", "AmbientOcclusionFactor"]);
  assert.deepEqual(typesOf(main?.overloads?.[main.overloadIndex!]), typesOf(main));
  assert.deepEqual(typesOf(services.hover(lighting, at(lighting, 336, "mainLight"))), ["Light"]);
  // A banner comment set off by a blank line is not the declaration's doc.
  assert.equal(main?.doc, undefined);
  assert.equal(services.hover(lighting, at(lighting, 336, "mainLight"))?.title, "Light mainLight");
});

test("golden: other-variant notice (DistanceAttenuation Quest branch is inactive; condition shown)", () => {
  const file = "<URP>/ShaderLibrary/RealtimeLights.hlsl";
  assert.deepEqual(services.definition(file, at(file, 181, "DistanceAttenuation")), []);
  assert.equal(services.unit.result.inactiveRanges.get(file)?.some((r) => 181 >= r.startLine && 181 <= r.endLine), true);
  assert.match(services.inactiveCondition(file, 181, load(file)!) ?? "", /UNITY_PLATFORM_META_QUEST/);
});

// URP's Input.hlsl defines UNITY_MATRIX_* before it includes UnityInput.hlsl,
// which declares the matrices. Lit's ForwardLit pass expands UNITY_MATRIX_VP
// (line 224) but never UNITY_MATRIX_I_VP (line 225): that body's name is still
// linked, to the declaration the end of the unit sees, and says so.
test("services: a name in a macro body the unit never expands links to the global it names", () => {
  const input = "<URP>/ShaderLibrary/Input.hlsl";
  assert.deepEqual(services.definition(input, at(input, 225, "unity_MatrixInvVP")).map(where), ["<URP>/ShaderLibrary/UnityInput.hlsl:234"]);
  const hover = services.hover(input, at(input, 225, "unity_MatrixInvVP"));
  assert.equal(hover?.title, "float4x4 unity_MatrixInvVP");
  assert.equal(hover?.unexpanded, true);
  // An expanded body: the expansion's link, no note.
  assert.equal(services.hover(input, at(input, 224, "unity_MatrixVP"))?.unexpanded, undefined);
  const decl = "<URP>/ShaderLibrary/UnityInput.hlsl";
  assert.ok(services.references(decl, at(decl, 234, "unity_MatrixInvVP")).map(where).includes(`${input}:225`));
});

test("services: unexpanded body names skip members, several declarations, and expanded bodies", () => {
  const text = [
    "#define LATER later_global", // 1: never expanded, declared below: linked
    "#define MEMBER(s) s.later_global", // 2: a member: not linked
    "#define TWICE twice", // 3: two overloads: not linked
    "#define LOCAL shadowed", // 4: expanded where a local shadows it: the expansion's link
    "#define PROTO proto", // 5: a prototype and its definition: one declaration
    "#define NOWHERE missing_name", // 6: no declaration
    "float later_global;",
    "float twice(float a) { return a; }",
    "float twice(int a) { return a; }",
    "float proto(float a);",
    "float proto(float a) { return a; }",
    "float shadowed;",
    "float f() { float shadowed = 1; return LOCAL; }",
  ].join("\n");
  const file = new SourceFile("u.hlsl", text);
  const result = preprocess({ segments: [{ file }], predefined: {}, resolveInclude: () => null, loadFile: () => file });
  const unit = UnitServices.analyze(result);
  const offset = (line: number, word: string) => file.lineStartOffset(line) + file.lineText(line).lastIndexOf(word) + 1;
  const definitionLine = (line: number, word: string) => unit.definition("u.hlsl", offset(line, word)).map((l) => file.lineOf(l.start));
  assert.deepEqual(definitionLine(1, "later_global"), [7]);
  assert.equal(unit.hover("u.hlsl", offset(1, "later_global"))?.unexpanded, true);
  assert.deepEqual(definitionLine(2, "later_global"), []);
  assert.deepEqual(definitionLine(3, "twice"), []);
  assert.deepEqual(definitionLine(4, "shadowed"), [13]);
  assert.equal(unit.hover("u.hlsl", offset(4, "shadowed"))?.unexpanded, undefined);
  assert.deepEqual(definitionLine(5, "proto"), [10]);
  assert.deepEqual(definitionLine(6, "missing_name"), []);
  // Colored like a read.
  const tokens = fileViewFromUnits([unit], "u.hlsl").tokens.filter((t) => t.line <= 6 && t.col > 9).map((t) => `${t.line}:${t.type}:${t.modifiers}`);
  assert.deepEqual(tokens, ["1:variable:0", "4:variable:0", "5:function:0"]);
});
