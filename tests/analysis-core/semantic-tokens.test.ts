import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import os from "node:os";
import { encodeSemanticTokens, semanticTokensFromIndexUnit, symbolKindFromId, tokenTypeFor } from "../../src/analysis-core/services/semantic-tokens";

test("symbol id -> kind -> token type", () => {
  assert.equal(symbolKindFromId("<URP>/Shaders/LitInput.hlsl#function:InitializeStandardLitSurfaceData(float2,struct x)"), "function");
  assert.equal(tokenTypeFor("<URP>/ShaderLibrary/Input.hlsl#field:InputData.positionWS"), "property");
  assert.equal(tokenTypeFor("<URP>/a.hlsl#function:Foo(float2)/parameter:uv@120"), "parameter");
  assert.equal(tokenTypeFor("<URP>/a.hlsl#function:Foo(float2)/variable:color@180"), "variable");
  assert.equal(tokenTypeFor("<CORE>/ShaderLibrary/API/D3D11.hlsl#macro:TEXTURE2D_ARGS"), "macro");
  assert.equal(tokenTypeFor("<CORE>/x.hlsl#function:S.Get()"), "method");
});

test("encoding is relative and 0-based", () => {
  const data = encodeSemanticTokens([
    { line: 1, col: 5, length: 3, type: "function", modifiers: 1 },
    { line: 1, col: 12, length: 2, type: "variable", modifiers: 0 },
    { line: 3, col: 2, length: 4, type: "macro", modifiers: 0 },
  ]);
  assert.deepEqual(data, [0, 4, 3, 5, 1, 0, 7, 2, 3, 0, 2, 1, 4, 7, 0]);
});

test("LitInput.hlsl tokens from the v5 index", () => {
  const out = fs.mkdtempSync(path.join(os.tmpdir(), "v5-tokens-"));
  const r = spawnSync(process.execPath, [
    "--max-old-space-size=8192", "--disable-warning=ExperimentalWarning", "--disable-warning=MODULE_TYPELESS_PACKAGE_JSON",
    "--import", "./tools/_lib/ts-register.mjs", "tools/build-index.mjs", "--out", out,
  ], { cwd: process.cwd(), encoding: "utf8" });
  assert.equal(r.status, 0, r.stderr);
  const unit = JSON.parse(fs.readFileSync(path.join(out, "units", `${Buffer.from("<URP>/Shaders/LitInput.hlsl").toString("base64url")}.json`), "utf8"));
  const tokens = semanticTokensFromIndexUnit(unit);
  const src = fs.readFileSync("Packages/com.unity.render-pipelines.universal/Shaders/LitInput.hlsl", "utf8").replace(/\r\n/g, "\n").split("\n");
  const tokenAt = (line: number, word: string) => tokens.find((t) => t.line === line && t.col === src[line - 1].indexOf(word) + 1);
  assert.equal(tokenAt(248, "InitializeStandardLitSurfaceData")?.type, "function");
  assert.equal(tokenAt(248, "InitializeStandardLitSurfaceData")?.modifiers, 1); // declaration
  assert.equal(tokenAt(250, "_BaseMap")?.type, "variable");
  assert.equal(tokenAt(250, "TEXTURE2D_ARGS")?.type, "macro");
  assert.equal(tokenAt(250, "SampleAlbedoAlpha")?.type, "function");
  assert.equal(tokenAt(251, "albedoAlpha")?.type, "variable");
  assert.equal(tokenAt(248, "uv")?.type, "parameter");
  fs.rmSync(out, { recursive: true, force: true });
});
