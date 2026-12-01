#!/usr/bin/env node
// Unity injected-define check (plan §9 R11 step 0): the analysis core's
// predefines against what Unity's own preprocessor produced
// (tools/oracle DefineProbe.cs -> summarize-define-probe.mjs ->
// tools/checks/oracle/unity-defines.json).
//
// - the generated core data (unity-defines.generated.ts) is the fixture's
//   projection, so nobody edited one without the other
// - every measured program (platform x shader target x stage) is rebuilt by
//   unityPredefines() name for name and value for value
// - UNITY_VERSION follows the measured layout, and the core's source editor
//   version is the one the package sources came from
//
//   node --import ./tools/_lib/ts-register.mjs tools/checks/check-unity-defines.mjs

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const core = (rel) => import(pathToFileURL(path.join(repoRoot, "src", "analysis-core", rel)).href);
const { UNITY_MEASURED_DEFINES } = await core("unit/unity-defines.generated.ts");
const { unityPredefines, unityVersionDefine, UNITY_SOURCE_EDITOR_VERSION, UNITY_PLATFORM_IDS } = await core("unit/unity-pass-unit.ts");
const fixture = JSON.parse(fs.readFileSync(path.join(repoRoot, "tools", "checks", "oracle", "unity-defines.json"), "utf8"));
const packageSource = JSON.parse(fs.readFileSync(path.join(repoRoot, "Packages", "UNITY_PACKAGE_SOURCE.json"), "utf8"));

const failures = [];
const notes = [];

// 1. Generated core data = fixture projection (same fields, same order as the summarizer writes).
const projection = {
  unityVersion: fixture.unityVersion,
  stageDefines: fixture.stageDefines,
  implicitKeywords: fixture.implicitKeywords,
  keywordTargetMinimum: fixture.keywordTargetMinimum,
  keywordDeclaredValue: fixture.keywordDeclaredValue,
  shortcuts: fixture.shortcuts,
  instancingOptions: fixture.instancingOptions,
  settingDefaults: fixture.settingDefaults,
  platforms: Object.fromEntries(Object.entries(fixture.platforms).map(([id, p]) => [id, { base: p.base, builtinConstants: p.builtinConstants, targets: p.targets, settings: p.settings, pragmas: p.pragmas }])),
};
if (JSON.stringify(projection) !== JSON.stringify(UNITY_MEASURED_DEFINES)) {
  failures.push("unity-defines.generated.ts differs from tools/checks/oracle/unity-defines.json; rerun node tools/oracle/summarize-define-probe.mjs");
}
const measuredIds = Object.keys(fixture.platforms).sort();
if (JSON.stringify([...UNITY_PLATFORM_IDS]) !== JSON.stringify(measuredIds)) failures.push(`UNITY_PLATFORM_IDS ${UNITY_PLATFORM_IDS.join(",")} != measured ${measuredIds.join(",")}`);

// 2. Every measured program rebuilt by the core. The probe project's own
// settings (color space, encodings) are read back from each program through
// the measured setting table: a program whose setting names match no option fails.
function settingsOf(platform, defines) {
  const settings = {};
  for (const [group, options] of Object.entries(fixture.platforms[platform].settings)) {
    const names = new Set(Object.values(options).flatMap((d) => Object.keys(d ?? {})));
    const seen = Object.keys(defines).filter((n) => names.has(n)).sort().join(",");
    const option = Object.entries(options).find(([, d]) => d && Object.keys(d).sort().join(",") === seen)?.[0];
    if (!option) return { error: `${group}: measured ${seen || "(none)"} matches no option` };
    settings[group] = option;
  }
  return { settings };
}
let rebuilt = 0;
for (const sample of fixture.samples) {
  const label = `${sample.platform} ${sample.pass} ${sample.stage} (target ${sample.shaderTarget})`;
  const { settings, error } = settingsOf(sample.platform, sample.defines);
  if (error) {
    failures.push(`${label}: ${error}`);
    continue;
  }
  const expected = { ...sample.defines };
  const actual = unityPredefines({ platform: sample.platform, stage: sample.stage, shaderTarget: sample.shaderTarget, settings });
  // UNITY_VERSION is the probing editor's; checked on its own below.
  delete expected.UNITY_VERSION;
  delete actual.UNITY_VERSION;
  const problems = [];
  for (const name of new Set([...Object.keys(expected), ...Object.keys(actual)])) {
    if (!(name in actual)) problems.push(`missing ${name}`);
    else if (!(name in expected)) problems.push(`extra ${name}`);
    else if (expected[name] !== actual[name]) problems.push(`${name} = ${JSON.stringify(actual[name])}, Unity ${JSON.stringify(expected[name])}`);
  }
  if (problems.length > 0) failures.push(`${label}: ${problems.join("; ")}`);
  else rebuilt += 1;
}

// 3. Versions.
if (unityVersionDefine(fixture.unityVersion) !== fixture.unityVersionDefine) {
  failures.push(`UNITY_VERSION layout: unityVersionDefine(${fixture.unityVersion}) = ${unityVersionDefine(fixture.unityVersion)}, Unity ${fixture.unityVersionDefine}`);
}
if (UNITY_SOURCE_EDITOR_VERSION !== packageSource.editorVersion) {
  failures.push(`UNITY_SOURCE_EDITOR_VERSION ${UNITY_SOURCE_EDITOR_VERSION} != Packages/UNITY_PACKAGE_SOURCE.json editorVersion ${packageSource.editorVersion}`);
}
if (fixture.unityVersion !== packageSource.editorVersion) {
  notes.push(`measured with ${fixture.unityVersion}, package sources from ${packageSource.editorVersion}`);
}
if (fixture.unmeasuredPlatforms.length > 0) notes.push(`unmeasured: ${fixture.unmeasuredPlatforms.join(", ")}`);

if (failures.length > 0) {
  for (const failure of failures) console.error(`[check-unity-defines] ${failure}`);
  console.error(`[check-unity-defines] FAILED (${failures.length})`);
  process.exit(1);
}
console.log(`[check-unity-defines] ok platforms=${measuredIds.length} programs=${rebuilt}${notes.length ? ` (${notes.join("; ")})` : ""}`);
