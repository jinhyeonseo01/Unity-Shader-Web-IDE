#!/usr/bin/env node
// Turns the Unity define probe (DefineProbe.cs) into committed data:
//   tools/checks/oracle/unity-defines.json          measured facts (fixture for check:unity-defines)
//   src/analysis-core/unit/unity-defines.generated.ts  the same facts for the analysis core
// and classifies the scan candidates (scan-injected-defines.mjs) by what the probe saw.
// Plan §9 R11 step 0.
//
//   node tools/oracle/summarize-define-probe.mjs
//
// Input : tools/oracle/unity-project/OracleOutput/{define-probe.json, injected-scan.json}

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const outDir = path.join(repoRoot, "tools", "oracle", "unity-project", "OracleOutput");
const fixturePath = path.join(repoRoot, "tools", "checks", "oracle", "unity-defines.json");
const generatedPath = path.join(repoRoot, "src", "analysis-core", "unit", "unity-defines.generated.ts");

// Defines a project or player setting switches (one change at a time in the probe).
export const SETTING_GROUPS = {
  colorSpace: { names: ["UNITY_COLORSPACE_GAMMA"], options: { linear: "colorspace-linear", gamma: "colorspace-gamma" }, default: "linear" },
  lightmapEncoding: {
    names: ["UNITY_LIGHTMAP_DLDR_ENCODING", "UNITY_LIGHTMAP_RGBM_ENCODING", "UNITY_LIGHTMAP_FULL_HDR"],
    options: { low: "lightmap-encoding-low", normal: "lightmap-encoding-normal", high: "lightmap-encoding-high" },
    default: "normal",
  },
  normalMapEncoding: { names: ["UNITY_NO_DXT5nm", "UNITY_ASTC_NORMALMAP_ENCODING"], options: { xyz: "normalmap-xyz", dxt5nm: "normalmap-dxt5nm" }, default: "xyz" },
  shaderPrecision: { names: ["UNITY_UNIFIED_SHADER_PRECISION_MODEL"], options: { platformDefault: "precision-platformdefault", unified: "precision-unified" }, default: "platformDefault" },
};
const SETTING_NAMES = new Set(Object.values(SETTING_GROUPS).flatMap((g) => g.names));
const isTargetName = (n) => n === "SHADER_TARGET" || /^SHADER_(AVAILABLE|REQUIRE)_/.test(n);
const isStageName = (n) => /^SHADER_STAGE_/.test(n);
const TARGET_PASSES = { 25: "Default", 35: "Target35", 45: "Target45", 50: "Tess" };
const PRAGMA_PASSES = { "use_dxc": "UseDxc", "enable_cbuffer": "EnableCbuffer", "require Native16Bit": "RequireNative16Bit", "require WaveBasic": "RequireWave" };
const INSTANCING_OPTION_PASSES = {
  assumeuniformscaling: "InstOptAssumeUniformScaling",
  nomatrices: "InstOptNoMatrices",
  nolightprobe: "InstOptNoLightProbe",
  nolightmap: "InstOptNoLightmap",
  lodfade: "InstOptLodFade",
  renderinglayer: "InstOptRenderingLayer",
  "maxcount:50": "InstOptMaxCount",
  "procedural:ProbeSetup": "InstOptProcedural",
};

function load(name) {
  const file = path.join(outDir, name);
  if (!fs.existsSync(file)) throw new Error(`${file} missing; run the probe first`);
  return JSON.parse(fs.readFileSync(file, "utf8"));
}

const sorted = (obj) => Object.fromEntries(Object.entries(obj).sort(([a], [b]) => a.localeCompare(b)));
function diff(a, b) {
  const out = {};
  for (const n of new Set([...Object.keys(a), ...Object.keys(b)])) if (a[n] !== b[n]) out[n] = n in b ? b[n] : null;
  return sorted(out);
}

function main() {
  const probe = load("define-probe.json");
  const scan = load("injected-scan.json");
  const cases = probe.cases.filter((c) => !c.error);
  const builtinEnum = new Set(probe.builtinShaderDefines ?? []);

  // A program's defines for (variation, platform, pass, stage, keywords): taken
  // from whichever request returned that stage's program (see DefineProbe.cs).
  const program = (variation, platform, pass, stage, keywords = "") => {
    for (const c of cases) {
      if (c.variation !== variation || c.platform !== platform || c.pass !== pass || (c.keywords ?? []).join(",") !== keywords) continue;
      for (const chunk of c.chunks ?? []) if (chunk.stage === stage) return chunk.defines;
    }
    return null;
  };

  const platformIds = [...new Set(cases.filter((c) => c.variation === "baseline").map((c) => c.platform))];
  const platforms = {};
  const unmeasured = [];
  for (const id of platformIds) {
    const vertex = program("baseline", id, "Default", "vertex");
    if (!vertex) {
      unmeasured.push(id);
      continue;
    }
    const fragmentMeasured = program("baseline", id, "Default", "fragment");
    const strip = (defines) => sorted(Object.fromEntries(Object.entries(defines).filter(([n]) => !isTargetName(n) && !isStageName(n) && !SETTING_NAMES.has(n) && n !== "UNITY_VERSION")));
    const base = strip(vertex);
    // Vertex and fragment differ only in SHADER_STAGE_* wherever both were measured.
    const stageDiff = fragmentMeasured ? diff(strip(vertex), strip(fragmentMeasured)) : null;

    const targets = {};
    for (const [target, pass] of Object.entries(TARGET_PASSES)) {
      // Target names are the same in every stage; GLCore returns only some stages.
      const d = ["vertex", "fragment", "hull", "domain", "geometry"].map((stage) => program("baseline", id, pass, stage)).find(Boolean);
      targets[target] = d ? sorted(Object.fromEntries(Object.entries(d).filter(([n]) => isTargetName(n)))) : null;
    }

    const settings = {};
    for (const [group, spec] of Object.entries(SETTING_GROUPS)) {
      settings[group] = {};
      for (const [option, variation] of Object.entries(spec.options)) {
        const d = program(variation, id, "Default", "vertex");
        settings[group][option] = d ? sorted(Object.fromEntries(Object.entries(d).filter(([n]) => spec.names.includes(n)))) : null;
      }
    }

    const pragmas = {};
    for (const [pragma, pass] of Object.entries(PRAGMA_PASSES)) {
      const d = program("baseline", id, pass, "vertex") ?? program("baseline", id, pass, "fragment");
      const ref = d && (d.SHADER_STAGE_VERTEX ? vertex : fragmentMeasured);
      pragmas[pragma] = d && ref ? diff(ref, d) : null;
    }

    // Unity also emits `static const int NAME = 0;` for built-in defines that
    // are off on this platform (BuiltinShaderDefine); read them from the raw
    // output. Only enum names count: Vulkan's binary header can cut into a line
    // ("UNNO_DXT5nm"). Setting defines that are on in the probe project are
    // added too: every setting define that was off came out as a constant.
    const rawFile = path.join(outDir, "define-probe-raw", `${id}.Default.vertex.hlsl`);
    const raw = fs.existsSync(rawFile)
      ? [...fs.readFileSync(rawFile, "utf8").replace(/\0/g, "").matchAll(/^static const int ([A-Za-z_]\w*) = 0;$/gm)].map((m) => m[1])
      : [];
    const builtinConstants = [...new Set([...raw, ...SETTING_NAMES].filter((n) => builtinEnum.has(n)))].sort();

    const caseOf = cases.find((c) => c.platform === id && c.variation === "baseline");
    platforms[id] = {
      targetSupported: Boolean(caseOf?.targetSupported),
      fragmentMeasured: Boolean(fragmentMeasured),
      vertexFragmentDiff: stageDiff,
      base,
      builtinConstants,
      targets,
      settings,
      pragmas,
    };
  }

  const ref = "d3d11";
  const stageDefines = {};
  for (const stage of ["vertex", "fragment", "hull", "domain", "geometry"]) {
    const d = program("baseline", ref, "Tess", stage);
    stageDefines[stage] = d ? Object.keys(d).filter(isStageName) : [];
  }

  const passKeywords = probe.passKeywords;
  const implicitKeywords = [...(passKeywords.Default ?? [])].sort();
  const shortcuts = {};
  for (const [pragma, pass] of Object.entries({
    multi_compile_instancing: "Instancing",
    multi_compile_fog: "Fog",
    multi_compile_fwdbase: "FwdBase",
    multi_compile_fwdadd: "FwdAdd",
    multi_compile_fwdadd_fullshadows: "FwdAddFullShadows",
    multi_compile_shadowcaster: "ShadowCaster",
    multi_compile_prepassfinal: "PrepassFinal",
    multi_compile_lightpass: "LightPass",
    multi_compile_particles: "Particles",
  })) {
    shortcuts[pragma] = (passKeywords[pass] ?? []).filter((k) => !implicitKeywords.includes(k));
  }

  const keywordTargetMinimum = {};
  const defaultVertex = program("baseline", ref, "Default", "vertex");
  for (const keyword of implicitKeywords) {
    const d = program("baseline", ref, "Default", "vertex", keyword);
    if (d && d.SHADER_TARGET !== defaultVertex.SHADER_TARGET) keywordTargetMinimum[keyword] = Number(d.SHADER_TARGET);
  }
  const inst = program("baseline", ref, "Instancing", "vertex", "INSTANCING_ON");
  if (inst && inst.SHADER_TARGET !== defaultVertex.SHADER_TARGET) keywordTargetMinimum.INSTANCING_ON = Number(inst.SHADER_TARGET);
  const implicitDeclared = implicitKeywords.filter((k) => program("baseline", ref, "Default", "vertex", k)?.[`${k}_KEYWORD_DECLARED`] !== undefined);

  const instancingBase = program("baseline", ref, "Instancing", "vertex");
  const instancingOptions = {};
  for (const [option, pass] of Object.entries(INSTANCING_OPTION_PASSES)) {
    const d = program("baseline", ref, pass, "vertex");
    instancingOptions[option] = d && instancingBase ? diff(instancingBase, d) : null;
  }
  const keywordDeclaredValue = instancingBase?.INSTANCING_ON_KEYWORD_DECLARED ?? null;

  // Every measured baseline program of the target passes (all stages), for
  // tools/checks/check-unity-defines.mjs: the core must rebuild each one from
  // base + settings + target + stage.
  const samples = [];
  for (const c of cases) {
    if (c.variation !== "baseline" || (c.keywords ?? []).length > 0 || !platforms[c.platform]) continue;
    const target = Object.entries(TARGET_PASSES).find(([, p]) => p === c.pass)?.[0];
    if (!target) continue;
    for (const chunk of c.chunks ?? []) {
      if (samples.some((x) => x.platform === c.platform && x.pass === c.pass && x.stage === chunk.stage)) continue;
      samples.push({ platform: c.platform, pass: c.pass, shaderTarget: Number(target), stage: chunk.stage, defines: sorted(chunk.defines) });
    }
  }

  const fixture = {
    schema: 1,
    unityVersion: probe.unityVersion,
    unityVersionDefine: defaultVertex?.UNITY_VERSION ?? null,
    exportedAt: probe.exportedAt,
    note: "Measured with tools/oracle DefineProbe.cs (PreprocessVariant). base = Default pass, vertex program, shader target 2.5, without target, stage and setting defines.",
    stageDefines,
    implicitKeywords,
    implicitKeywordsDeclaredDefine: implicitDeclared,
    keywordTargetMinimum: sorted(keywordTargetMinimum),
    keywordDeclaredValue,
    shortcuts,
    instancingOptions,
    settingDefaults: Object.fromEntries(Object.entries(SETTING_GROUPS).map(([g, s]) => [g, s.default])),
    unmeasuredPlatforms: unmeasured.sort(),
    platforms,
    samples,
  };
  fs.mkdirSync(path.dirname(fixturePath), { recursive: true });
  fs.writeFileSync(fixturePath, `${JSON.stringify(fixture, null, 2)}\n`, "utf8");

  const generated = [
    "// Generated by tools/oracle/summarize-define-probe.mjs from Unity's own",
    "// preprocessor output (tools/oracle DefineProbe.cs). Do not edit by hand.",
    `// Unity ${probe.unityVersion}, exported ${probe.exportedAt}.`,
    "",
    "/* eslint-disable */",
    `export const UNITY_MEASURED_DEFINES = ${JSON.stringify({
      unityVersion: fixture.unityVersion,
      stageDefines,
      implicitKeywords,
      keywordTargetMinimum: fixture.keywordTargetMinimum,
      keywordDeclaredValue,
      shortcuts,
      instancingOptions,
      settingDefaults: fixture.settingDefaults,
      platforms: Object.fromEntries(Object.entries(platforms).map(([id, p]) => [id, { base: p.base, builtinConstants: p.builtinConstants, targets: p.targets, settings: p.settings, pragmas: p.pragmas }])),
    }, null, 2)} as const;`,
    "",
  ].join("\n");
  fs.writeFileSync(generatedPath, generated, "utf8");

  // Classify the scan candidates by what the probe saw.
  const seen = new Map();
  for (const c of cases) for (const chunk of c.chunks ?? []) for (const n of Object.keys(chunk.defines)) if (!seen.has(n)) seen.set(n, `${c.platform}/${c.pass}`);
  const shortcutKeywords = new Set(Object.values(shortcuts).flat());
  const platformKeywordNames = new Set(Object.values(probe.platformKeywords ?? {}).flat());
  const classify = (name, byPackage) => {
    if (implicitKeywords.includes(name)) return "engine-implicit-keyword";
    if (shortcutKeywords.has(name)) return "engine-shortcut-keyword";
    if (seen.has(name)) return "engine-define";
    if (builtinEnum.has(name) || platformKeywordNames.has(name)) return "engine-setting-define-unseen";
    if (/^SHADER_API_|^SHADER_STAGE_|^UNITY_PLATFORM_|^UNITY_DEVICE_SUPPORTS_|^UNITY_COMPILER_|^SHADER_AVAILABLE_|^SHADER_TARGET/.test(name)) return "engine-unseen-platform";
    if (name.endsWith("_KEYWORD_DECLARED")) return "engine-keyword-declared";
    if (/^GL_/.test(name)) return "glsl-extension";
    if (/^(VFX_|HAVE_VFX|URP_USE_|URP_WORKFLOW_|SHADERPASS|SHADERGRAPH_|UITK_SHADERGRAPH|UNIVERSAL_SHADERPASS_INCLUDED|USE_GEOMETRY_SHADER|HAS_STRIPS|IS_OPAQUE_PARTICLE|IS_TRANSPARENT_PARTICLE|NULL_GEOMETRY_INPUT)/.test(name)) return "generated-code";
    if (/^(A_|CAS_|FSR_|STP_|SMAA_|LPM_|QRNG_|HDRP_|INTRINSIC_|PLATFORM_SUPPORTS_WAVE|HOST|BUILTIN_TARGET_API|FLARE_PREVIEW|HAMMERSLEY|PATCH_UTIL|GEOMETRY_POOL|UNIFIED_RT_|POM_NAME_ID|GET_CUBE_VERTEX_POSITION|MODIFY_MATRIX|SEED_DEBUGGING|USE_|SURFACE_GRADIENT|TERRAIN_RAY_MARCHING|EMISSIVE_SAMPLING_|UNIFORM_ENVSAMPLING|READ_EXPOSURE|HDRRANGEREDUCTION|PROCESS_FLIP|LIGHT_SAMPLING_|SSR_USE|NO_ALPHA|REQUIRE_|DECALS_4RT|SHADEROPTIONS_|TESSELLATION_ON|BLIT_SINGLE_SLICE|TEXTURESTACK_CLAMP|UNITY_OLD_PREPROCESSOR|_CONSERVATIVE_DEPTH_OFFSET|_CLEAR_STENCIL_PARTIAL|_DEPTH_AS_INPUT|UNITY_METAL_DEBUG|UNITY_RAY_TRACING_GLOBAL)/.test(name)) return "includer-option";
    if (Object.keys(byPackage).length === 1 && byPackage.BUILTIN) return "builtin-rp-keyword-or-option";
    return "other";
  };
  const classes = {};
  const rows = [];
  for (const cand of scan.candidates) {
    const cls = classify(cand.name, cand.byPackage);
    classes[cls] = (classes[cls] ?? 0) + 1;
    rows.push({ name: cand.name, class: cls, uses: cand.uses, files: cand.fileCount, byPackage: cand.byPackage, seenIn: seen.get(cand.name) ?? null, sample: cand.samples[0] });
  }
  fs.writeFileSync(path.join(outDir, "candidate-classes.json"), `${JSON.stringify({ classes, rows }, null, 2)}\n`, "utf8");

  process.stdout.write(`[summarize-define-probe] platforms=${Object.keys(platforms).length} unmeasured=${unmeasured.join(",") || "-"} candidates=${scan.candidates.length} ${JSON.stringify(classes)}\n`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
