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

import type { SourceFile } from "../text/source-file";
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
  resolveInclude: (literal: string, fromFileId: string, angled: boolean) => string | null;
  loadFile: (fileId: string) => SourceFile | null;
};

export function passSegments(file: SourceFile, structure: ShaderStructure, subShaderIndex: number, passIndex: number): Segment[] | null {
  const sub = structure.subShaders[subShaderIndex];
  const pass = sub?.passes[passIndex];
  if (!pass || !pass.program) return null;
  const blocks = [...structure.includes, ...sub.includes, ...pass.includes, pass.program];
  return blocks.map((block) => ({ file, start: block.start, end: block.end }));
}

// Unity shortcut pragmas and the keywords they declare.
const SHORTCUT_PRAGMA_KEYWORDS: Record<string, string[]> = {
  multi_compile_fog: ["FOG_LINEAR", "FOG_EXP", "FOG_EXP2"],
  multi_compile_instancing: ["INSTANCING_ON"],
};

export type PragmaFacts = { shaderTarget: number; declaredKeywords: Set<string>; dynamicKeywords: Set<string> };

export function readPragmaFacts(result: PreprocessResult): PragmaFacts {
  let shaderTarget = 25;
  const declaredKeywords = new Set<string>();
  const dynamicKeywords = new Set<string>();
  for (const pragma of result.pragmas) {
    if (!pragma.honored) continue;
    const words = pragma.text.split(/\s+/).filter(Boolean);
    const directive = words[0] ?? "";
    if (directive === "target" && words[1]) {
      const m = /^(\d+)\.(\d+)$/.exec(words[1]);
      if (m) shaderTarget = Number(m[1]) * 10 + Number(m[2]);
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
  return { shaderTarget, declaredKeywords, dynamicKeywords };
}

export function preprocessUnityPass(input: PassUnitInput): { result: PreprocessResult; facts: PragmaFacts } | null {
  const structure = input.structure ?? scanShaderStructure(input.file);
  const segments = passSegments(input.file, structure, input.subShaderIndex, input.passIndex);
  if (!segments) return null;
  const base = {
    ...UNITY_PLATFORM_DEFINES[input.platform],
    ...UNITY_STAGE_DEFINES[input.stage],
  };
  const run = (predefined: Record<string, string>) => preprocess({
    segments,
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

  let predefined: Record<string, string> = { ...base, SHADER_TARGET: "25" };
  let result = run(predefined);
  let facts = readPragmaFacts(result);
  for (let iteration = 0; iteration < 3; iteration += 1) {
    const next = derive(facts);
    if (signature(next) === signature(predefined)) break;
    predefined = next;
    result = run(predefined);
    facts = readPragmaFacts(result);
  }
  return { result, facts };
}
