// Builds and preprocesses the translation unit Unity compiles for one
// ShaderLab pass, following Unity's rules:
//   - HLSLINCLUDE blocks of the enclosing Shader / SubShader / Pass come first,
//     then the pass program (HLSLPROGRAM / CGPROGRAM)
//   - platform and stage macros are predefined (UNITY_PLATFORM_DEFINES)
//   - SHADER_TARGET comes from `#pragma target X.Y` (default 2.5 -> 25)
//   - a requested keyword is defined (as 1) only when the unit declares it with
//     multi_compile* / shader_feature*; dynamic_branch* keywords are runtime
//     branches (Unity emits `static const int`), so they are never #defined
//   - every declared keyword (including dynamic_branch) gets <KEYWORD>_KEYWORD_DECLARED

import { SourceFile } from "../text/source-file";

// Unity emits `static const int KEYWORD = 0|1;` in front of the program for
// every declared keyword that is not enabled as a #define (verified against
// PreprocessVariant output: 77 constants in the default Lit ForwardLit
// variant, 76 when one keyword is enabled). dynamic_branch keywords always use
// the constant (1 when enabled). This synthetic file plays that role.
export const UNITY_GENERATED_FILE_ID = "<unity>/DynamicBranchKeywords.hlsl";
function dynamicBranchSegment(dynamicKeywords: Iterable<string>, enabled: ReadonlySet<string>): Segment | null {
  const lines = [...dynamicKeywords].sort().map((k) => `static const int ${k} = ${enabled.has(k) ? 1 : 0};`);
  return lines.length > 0 ? { file: new SourceFile(UNITY_GENERATED_FILE_ID, lines.map((l) => `${l}\n`).join("")) } : null;
}
import { preprocess, type PreprocessResult, type Segment } from "../preprocess/preprocessor";
import { scanShaderStructure, type ShaderStructure } from "../shaderlab/shaderlab-structure";

export type UnityPlatformId = "d3d" | "gles3";
export type UnityStage = "vertex" | "fragment";

// Unity's built-in defines per compile platform (subset that affects URP/Core sources).
export const UNITY_PLATFORM_DEFINES: Record<UnityPlatformId, Record<string, string>> = {
  d3d: {
    SHADER_API_D3D11: "1",
    SHADER_API_DESKTOP: "1",
    UNITY_REVERSED_Z: "1",
    UNITY_UV_STARTS_AT_TOP: "1",
    UNITY_NEAR_CLIP_VALUE: "(0.0)",
    UNITY_COMPILER_HLSL: "1",
    UNITY_VERSION: "60000608",
  },
  gles3: {
    SHADER_API_GLES3: "1",
    SHADER_API_MOBILE: "1",
    UNITY_NEAR_CLIP_VALUE: "(-1.0)",
    UNITY_COMPILER_HLSL: "1",
    UNITY_COMPILER_HLSL2GLSL: "1",
    UNITY_VERSION: "60000608",
  },
};

// Defines Unity sets from project or player settings and from the target
// device rather than from a #pragma (BuiltinShaderDefine and similar), limited
// to the ones URP/Core sources test. A profile keyword with one of these names
// is predefined as 1 even though no pass declares it (settings section
// "Unity settings and device", 2026-11-27).
export const UNITY_SETTING_DEFINES: readonly string[] = [
  "UNITY_COLORSPACE_GAMMA",
  "UNITY_UNIFIED_SHADER_PRECISION_MODEL",
  "UNITY_PRETRANSFORM_TO_DISPLAY_ORIENTATION",
  "UNITY_NO_DXT5nm",
  "UNITY_ASTC_NORMALMAP_ENCODING",
  "UNITY_LIGHTMAP_DLDR_ENCODING",
  "UNITY_LIGHTMAP_RGBM_ENCODING",
  "UNITY_VIRTUAL_TEXTURING",
  "UNITY_SINGLE_PASS_STEREO",
  "UNITY_DEVICE_SUPPORTS_NATIVE_16BIT",
  "UNITY_DEVICE_SUPPORTS_WAVE_ANY",
  "UNITY_PLATFORM_SUPPORTS_WAVE_32",
  "UNITY_PLATFORM_SUPPORTS_WAVE_64",
  "UNITY_NEEDS_RENDERPASS_FBFETCH_FALLBACK",
  "UNITY_NO_CUBEMAP_ARRAY",
];
const UNITY_SETTING_DEFINE_SET = new Set(UNITY_SETTING_DEFINES);

export const UNITY_STAGE_DEFINES: Record<UnityStage, Record<string, string>> = {
  vertex: { SHADER_STAGE_VERTEX: "1" },
  fragment: { SHADER_STAGE_FRAGMENT: "1" },
};

export type PassUnitInput = {
  file: SourceFile;
  structure?: ShaderStructure;
  subShaderIndex: number;
  passIndex: number;
  platform: UnityPlatformId;
  stage: UnityStage;
  keywords: string[];
  extraDefines?: Record<string, string>; // extra platform macros, e.g. UNITY_PLATFORM_META_QUEST
  resolveInclude: (literal: string, fromFileId: string, angled: boolean) => string | null;
  loadFile: (fileId: string) => SourceFile | null;
};

// Unity compiles a CGPROGRAM pass with these built-in CGIncludes in front of it
// (UnityShaderCompiler emits them; HLSLPROGRAM gets none). The defines it emits
// between them for `#pragma instancing_options` are not modeled (plan §3.13.4 PA5).
export const CG_PROLOGUE_FILE_ID = "<unity>/CGProgramPrologue.hlsl";
const CG_PROLOGUE = new SourceFile(CG_PROLOGUE_FILE_ID, [
  '#include "HLSLSupport.cginc"',
  '#include "UnityShaderVariables.cginc"',
  '#include "UnityShaderUtilities.cginc"',
  "",
].join("\n"));

/**
 * Segments of a file analyzed on its own (no .shader pass). A `.cginc` is CG
 * code that Unity only compiles inside a CGPROGRAM, so it gets the same
 * prologue as a CG pass; other files are analyzed alone. Shared by the index
 * generator and WorkspaceAnalyzer so both see the same unit.
 */
export function standaloneSegments(file: SourceFile): Segment[] {
  return file.fileId.toLowerCase().endsWith(".cginc") ? [{ file: CG_PROLOGUE }, { file }] : [{ file }];
}

/** Predefined macros for a file analyzed alone (no pass): the platform, the fragment stage, target 4.5. */
export function standaloneDefines(platform: UnityPlatformId = "d3d"): Record<string, string> {
  return { ...UNITY_PLATFORM_DEFINES[platform], ...UNITY_STAGE_DEFINES.fragment, SHADER_TARGET: "45" };
}

export function passSegments(file: SourceFile, structure: ShaderStructure, subShaderIndex: number, passIndex: number): Segment[] | null {
  const sub = structure.subShaders[subShaderIndex];
  const pass = sub?.passes[passIndex];
  if (!pass || !pass.program) return null;
  const blocks = [...structure.includes, ...sub.includes, ...pass.includes, pass.program];
  const segments: Segment[] = blocks.map((block) => ({ file, start: block.start, end: block.end }));
  return pass.program.language === "cg" ? [{ file: CG_PROLOGUE }, ...segments] : segments;
}

// Unity shortcut pragmas and the keywords they declare.
const SHORTCUT_PRAGMA_KEYWORDS: Record<string, string[]> = {
  multi_compile_fog: ["FOG_LINEAR", "FOG_EXP", "FOG_EXP2"],
  multi_compile_instancing: ["INSTANCING_ON"],
};

export type PragmaFacts = { shaderTarget: number; declaredKeywords: Set<string>; dynamicKeywords: Set<string> };

// `enabled`: keywords enabled in this unit, for conditional targets such as
// `#pragma target 4.5 DOTS_INSTANCING_ON` (applies only when the keyword is on).
// The highest applicable target wins; no target pragma means 2.5.
export function readPragmaFacts(result: PreprocessResult, enabled: ReadonlySet<string> = new Set()): PragmaFacts {
  let shaderTarget = 0;
  const declaredKeywords = new Set<string>();
  const dynamicKeywords = new Set<string>();
  for (const pragma of result.pragmas) {
    if (!pragma.honored) continue;
    const words = pragma.text.split(/\s+/).filter(Boolean);
    const directive = words[0] ?? "";
    if (directive === "target" && words[1]) {
      const m = /^(\d+)\.(\d+)$/.exec(words[1]);
      const required = words.slice(2);
      if (m && required.every((k) => enabled.has(k))) shaderTarget = Math.max(shaderTarget, Number(m[1]) * 10 + Number(m[2]));
      continue;
    }
    const shortcut = SHORTCUT_PRAGMA_KEYWORDS[directive];
    if (shortcut) {
      for (const keyword of shortcut) declaredKeywords.add(keyword);
      continue;
    }
    const isKeywordPragma = /^(multi_compile|shader_feature|dynamic_branch)/.test(directive);
    if (!isKeywordPragma) continue;
    const target = directive.startsWith("dynamic_branch") ? dynamicKeywords : declaredKeywords;
    for (const word of words.slice(1)) {
      if (/^_+$/.test(word)) continue;
      if (/^[A-Za-z_][A-Za-z0-9_]*$/.test(word)) target.add(word);
    }
  }
  return { shaderTarget: shaderTarget || 25, declaredKeywords, dynamicKeywords };
}

export function preprocessUnityPass(input: PassUnitInput): { result: PreprocessResult; facts: PragmaFacts } | null {
  const structure = input.structure ?? scanShaderStructure(input.file);
  const segments = passSegments(input.file, structure, input.subShaderIndex, input.passIndex);
  if (!segments) return null;
  const base = {
    ...UNITY_PLATFORM_DEFINES[input.platform],
    ...UNITY_STAGE_DEFINES[input.stage],
    ...Object.fromEntries(input.keywords.filter((k) => UNITY_SETTING_DEFINE_SET.has(k)).map((k) => [k, "1"])),
    ...(input.extraDefines ?? {}),
  };
  let generated: Segment | null = null;
  const run = (predefined: Record<string, string>) => preprocess({
    segments: generated ? [generated, ...segments] : segments,
    predefined,
    resolveInclude: input.resolveInclude,
    loadFile: input.loadFile,
  });

  // Pragmas (target, keyword declarations) can sit in conditional code and in
  // includes, so iterate until the derived defines stop changing (max 4 runs).
  const derive = (facts: PragmaFacts): Record<string, string> => {
    const predefined: Record<string, string> = { ...base, SHADER_TARGET: String(facts.shaderTarget) };
    for (const keyword of [...facts.declaredKeywords, ...facts.dynamicKeywords]) predefined[`${keyword}_KEYWORD_DECLARED`] = "1";
    for (const keyword of input.keywords) {
      if (facts.declaredKeywords.has(keyword) && !facts.dynamicKeywords.has(keyword)) predefined[keyword] = "1";
    }
    return predefined;
  };
  const signature = (defines: Record<string, string>) => Object.entries(defines).sort(([a], [b]) => a.localeCompare(b)).map(([k, v]) => `${k}=${v}`).join(";");

  const enabledIn = (defines: Record<string, string>) => new Set(input.keywords.filter((k) => defines[k] === "1"));
  let predefined: Record<string, string> = { ...base, SHADER_TARGET: "25" };
  let result = run(predefined);
  let facts = readPragmaFacts(result, enabledIn(predefined));
  for (let iteration = 0; iteration < 3; iteration += 1) {
    const next = derive(facts);
    const definedKeywords = new Set(Object.keys(next).filter((k) => input.keywords.includes(k)));
    const constantKeywords = [...facts.declaredKeywords, ...facts.dynamicKeywords].filter((k) => !definedKeywords.has(k));
    const nextGenerated = dynamicBranchSegment(new Set(constantKeywords), new Set(input.keywords));
    const generatedChanged = (nextGenerated?.file.text ?? "") !== (generated?.file.text ?? "");
    if (signature(next) === signature(predefined) && !generatedChanged) break;
    generated = nextGenerated;
    predefined = next;
    result = run(predefined);
    facts = readPragmaFacts(result, enabledIn(predefined));
  }
  return { result, facts };
}
