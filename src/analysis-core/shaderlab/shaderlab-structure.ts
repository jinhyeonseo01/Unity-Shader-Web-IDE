// Lightweight ShaderLab structure scanner: finds SubShader / Pass scopes, the
// embedded program blocks (HLSLPROGRAM/HLSLINCLUDE/CGPROGRAM/CGINCLUDE) and of
// the tags only a pass's LightMode (what the pass is for, shown with its
// name). Enough to build per-pass translation units; Properties, other tags
// and render state are not read.

import type { SourceFile } from "../text/source-file";

export type ProgramBlock = {
  kind: "program" | "include";
  language: "hlsl" | "cg";
  start: number; // offset of the first character after the opening keyword line
  end: number; // offset of the closing keyword
  startLine: number; // first content line
  endLine: number; // last content line
};

export type PassInfo = {
  index: number; // pass index within its SubShader (UsePass counts)
  line: number; // line of the `Pass` / `UsePass` keyword
  name: string | null;
  lightMode: string | null; // `Tags { "LightMode" = "..." }` of the pass
  usePass: string | null; // set for `UsePass "..."`
  program: ProgramBlock | null;
  includes: ProgramBlock[]; // HLSLINCLUDE blocks inside the pass
};

export type SubShaderInfo = {
  index: number;
  line: number; // line of the `SubShader` keyword
  includes: ProgramBlock[];
  passes: PassInfo[];
};

export type ShaderStructure = {
  name: string | null;
  includes: ProgramBlock[]; // Shader-level include blocks
  subShaders: SubShaderInfo[];
  fallbacks: string[]; // `Fallback "Name"` statements in source order (the last existing one applies)
  blocks: ProgramBlock[]; // all program blocks in source order
};

const OPEN_RE = /^\s*(HLSLPROGRAM|HLSLINCLUDE|CGPROGRAM|CGINCLUDE)\b/;
const CLOSE_RE = /^\s*(ENDHLSL|ENDCG)\b/;

// `stencil`: a `Stencil { ... }` block, where `Pass` is the stencil operation
// command (`Pass Keep`), not a pass.
type Scope = { kind: "shader" | "subshader" | "pass" | "stencil" | "other"; depth: number };

export function scanShaderStructure(file: SourceFile): ShaderStructure {
  const structure: ShaderStructure = { name: null, includes: [], subShaders: [], fallbacks: [], blocks: [] };
  const scopes: Scope[] = [];
  let depth = 0;
  let pendingScope: Scope["kind"] | null = null;
  let pendingLine = 0; // line of the keyword that opened pendingScope
  let currentSub: SubShaderInfo | null = null;
  let currentPass: PassInfo | null = null;

  const lineCount = file.lineCount;
  let line = 1;
  while (line <= lineCount) {
    const lineText = file.lineText(line);
    const open = OPEN_RE.exec(lineText);
    if (open) {
      const keyword = open[1];
      const contentStartLine = line + 1;
      let closeLine = line + 1;
      while (closeLine <= lineCount && !CLOSE_RE.test(file.lineText(closeLine))) closeLine += 1;
      const block: ProgramBlock = {
        kind: keyword.endsWith("INCLUDE") ? "include" : "program",
        language: keyword.startsWith("HLSL") ? "hlsl" : "cg",
        start: file.lineStartOffset(Math.min(contentStartLine, lineCount)),
        end: file.lineStartOffset(Math.min(closeLine, lineCount)),
        startLine: contentStartLine,
        endLine: closeLine - 1,
      };
      structure.blocks.push(block);
      if (block.kind === "program") {
        if (currentPass) currentPass.program = block;
      } else if (currentPass) currentPass.includes.push(block);
      else if (currentSub) currentSub.includes.push(block);
      else structure.includes.push(block);
      line = closeLine + 1;
      continue;
    }

    // Scan ShaderLab tokens on this line (strings and // comments aware).
    let i = 0;
    while (i < lineText.length) {
      const ch = lineText[i];
      if (ch === "/" && lineText[i + 1] === "/") break;
      if (ch === '"') {
        const close = lineText.indexOf('"', i + 1);
        const literal = lineText.slice(i + 1, close < 0 ? undefined : close);
        if (structure.name === null && pendingScope === "shader") structure.name = literal;
        if (literal === "LightMode" && currentPass && currentPass.lightMode === null && close >= 0) {
          const m = /^\s*=\s*"([^"]*)"/.exec(lineText.slice(close + 1));
          if (m) currentPass.lightMode = m[1];
        }
        if (pendingScope === "pass" && currentPass === null && /UsePass/.test(lineText.slice(0, i))) {
          // handled below via the UsePass keyword branch
        }
        i = close < 0 ? lineText.length : close + 1;
        continue;
      }
      if (/[A-Za-z_]/.test(ch)) {
        let j = i;
        while (j < lineText.length && /[A-Za-z0-9_]/.test(lineText[j])) j += 1;
        const word = lineText.slice(i, j);
        if (word === "Shader" && scopes.length === 0) pendingScope = "shader";
        else if (word === "SubShader") { pendingScope = "subshader"; pendingLine = line; }
        else if (word === "Stencil") pendingScope = "stencil";
        else if (word === "Pass" && currentSub && scopes[scopes.length - 1]?.kind !== "stencil") { pendingScope = "pass"; pendingLine = line; }
        else if (word === "Name" && currentPass) {
          const m = /"([^"]*)"/.exec(lineText.slice(j));
          if (m) currentPass.name = m[1];
        } else if ((word === "Fallback" || word === "FallBack") && scopes.length === 1) {
          const m = /"([^"]*)"/.exec(lineText.slice(j));
          if (m) structure.fallbacks.push(m[1]);
        } else if (word === "UsePass" && currentSub) {
          const m = /"([^"]*)"/.exec(lineText.slice(j));
          currentSub.passes.push({ index: currentSub.passes.length, line, name: null, lightMode: null, usePass: m ? m[1] : "", program: null, includes: [] });
        }
        i = j;
        continue;
      }
      if (ch === "{") {
        depth += 1;
        const kind = pendingScope ?? "other";
        scopes.push({ kind, depth });
        if (kind === "subshader") {
          currentSub = { index: structure.subShaders.length, line: pendingLine, includes: [], passes: [] };
          structure.subShaders.push(currentSub);
        } else if (kind === "pass" && currentSub) {
          currentPass = { index: currentSub.passes.length, line: pendingLine, name: null, lightMode: null, usePass: null, program: null, includes: [] };
          currentSub.passes.push(currentPass);
        }
        pendingScope = null;
      } else if (ch === "}") {
        const scope = scopes.pop();
        depth -= 1;
        if (scope?.kind === "pass") currentPass = null;
        else if (scope?.kind === "subshader") currentSub = null;
      }
      i += 1;
    }
    line += 1;
  }
  return structure;
}
