import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { SourceFile } from "../../src/analysis-core/text/source-file";
import { createIncludeResolver, PACKAGE_SOURCE_DIRS } from "../../src/analysis-core/preprocess/include-resolver";
import { preprocessUnityPass } from "../../src/analysis-core/unit/unity-pass-unit";
import { UnitServices } from "../../src/analysis-core/services/services";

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
  assert.equal(main?.overloads?.[main.overloadIndex!], main?.title);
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
