// Outline entries for the ShaderLab structure of a .shader file: one per
// SubShader and per Pass / UsePass, pointing at the keyword. Shared by the
// Index v5 generator (package files) and the analysis worker (workspace files)
// so both list the same entries.

import type { SourceFile } from "../text/source-file";
import { scanShaderStructure, type ShaderStructure } from "./shaderlab-structure";

export type StructureOutlineRow = {
  symbolId: string;
  kind: "subshader" | "pass";
  name: string;
  line: number; // 1-based
  col: number; // 1-based
  length: number;
};

export function shaderStructureOutline(file: SourceFile, structure: ShaderStructure = scanShaderStructure(file)): StructureOutlineRow[] {
  const rows: StructureOutlineRow[] = [];
  const keywordAt = (line: number, keyword: string) => Math.max(1, file.lineText(line).indexOf(keyword) + 1);
  for (const sub of structure.subShaders) {
    rows.push({ symbolId: `${file.fileId}#subshader:${sub.index}`, kind: "subshader", name: `SubShader ${sub.index}`, line: sub.line, col: keywordAt(sub.line, "SubShader"), length: 9 });
    for (const pass of sub.passes) {
      const keyword = pass.usePass !== null ? "UsePass" : "Pass";
      const name = pass.usePass !== null ? `UsePass "${pass.usePass}"` : (pass.name ?? `Pass ${pass.index}`);
      rows.push({ symbolId: `${file.fileId}#pass:${sub.index}.${pass.index}`, kind: "pass", name, line: pass.line, col: keywordAt(pass.line, keyword), length: keyword.length });
    }
  }
  return rows;
}
