import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { IndexClient } from "../../src/analysis-core/index-client/index-client";
import { unitKey } from "../../src/analysis-core/index-client/chunk";

const out = fs.mkdtempSync(path.join(os.tmpdir(), "v5-client-"));
const built = spawnSync(process.execPath, [
  "--max-old-space-size=8192", "--disable-warning=ExperimentalWarning", "--disable-warning=MODULE_TYPELESS_PACKAGE_JSON",
  "--import", "./tools/_lib/ts-register.mjs", "tools/build-index.mjs", "--out", out,
], { cwd: process.cwd(), encoding: "utf8" });

const client = new IndexClient(async (rel) => JSON.parse(fs.readFileSync(path.join(out, rel), "utf8")));
const src = (fileId: string) => {
  const rel = fileId.startsWith("<URP>/") ? `Packages/com.unity.render-pipelines.universal/${fileId.slice(6)}` : `Packages/com.unity.render-pipelines.core/${fileId.slice(7)}`;
  return fs.readFileSync(rel, "utf8").replace(/\r\n/g, "\n").split("\n");
};
const pos = (fileId: string, line: number, word: string) => ({ line, col: src(fileId)[line - 1].indexOf(word) + 2 }); // inside the word

test("index builds", () => assert.equal(built.status, 0, built.stderr));

test("unitKey matches the generator's base64url keys", () => {
  assert.equal(unitKey("<URP>/Shaders/LitInput.hlsl"), Buffer.from("<URP>/Shaders/LitInput.hlsl").toString("base64url"));
});

test("definition from the index (no analysis at runtime)", async () => {
  const lit = "<URP>/Shaders/LitInput.hlsl";
  assert.deepEqual((await client.definition(lit, pos(lit, 250, "_BaseMap"))).map((l) => `${l.fileId}:${l.line}`), ["<URP>/ShaderLibrary/SurfaceInput.hlsl:10"]);
  const lighting = "<URP>/ShaderLibrary/Lighting.hlsl";
  assert.deepEqual((await client.definition(lighting, pos(lighting, 336, "GetMainLight"))).map((l) => `${l.fileId}:${l.line}`), ["<URP>/ShaderLibrary/RealtimeLights.hlsl:141"]);
});

test("definition on an include literal opens the target file", async () => {
  const lit = "<URP>/Shaders/LitInput.hlsl";
  const lines = src(lit);
  const line = lines.findIndex((l) => l.includes('#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"')) + 1;
  assert.ok(line > 0);
  const at = (col: number) => client.definition(lit, { line, col }).then((ls) => ls.map((l) => `${l.fileId}:${l.line}`));
  assert.deepEqual(await at(lines[line - 1].indexOf("Core.hlsl") + 1), ["<URP>/ShaderLibrary/Core.hlsl:1"]);
  assert.deepEqual(await at(1), []);
});

test("references across files from the xref chunks", async () => {
  const refs = await client.references("<URP>/ShaderLibrary/SurfaceInput.hlsl", pos("<URP>/ShaderLibrary/SurfaceInput.hlsl", 10, "_BaseMap"));
  const where = refs.map((r) => `${r.fileId}:${r.line}`);
  assert.ok(where.includes("<URP>/Shaders/LitInput.hlsl:250"), where.slice(0, 10).join(" "));
  assert.ok(refs.length >= 2);
});

test("hover and semantic tokens from the index", async () => {
  const lighting = "<URP>/ShaderLibrary/Lighting.hlsl";
  const h = await client.hover(lighting, pos(lighting, 336, "GetMainLight"));
  assert.equal(h?.title, "Light GetMainLight(InputData, half4, AmbientOcclusionFactor)");
  const data = await client.semanticTokens("<URP>/Shaders/LitInput.hlsl");
  assert.ok(data.length > 100 && data.length % 5 === 0);
});

test.after(() => fs.rmSync(out, { recursive: true, force: true }));
