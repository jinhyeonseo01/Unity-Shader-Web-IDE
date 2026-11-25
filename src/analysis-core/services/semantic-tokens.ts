// Semantic tokens = a projection of resolved occurrences (plan D12): each
// identifier gets the kind of the symbol it resolves to. No weighting or
// guessing. Works on Index v5 unit data, so package files are highlighted
// without any runtime analysis.

export const SEMANTIC_TOKEN_TYPES = ["type", "struct", "parameter", "variable", "property", "function", "method", "macro"] as const;
export const SEMANTIC_TOKEN_MODIFIERS = ["declaration", "readonly", "static", "defaultLibrary", "inactive"] as const;

export type SemanticTokenType = (typeof SEMANTIC_TOKEN_TYPES)[number];

const ROLE_DECL = 0;
const ROLE_MACRO_DECL_OR_USE = new Set([5, 6]);

// Symbol id formats (binder.ts):
//   <fileId>#<kind>:<name>[(sig)][~n]            non-local
//   <container>/<kind>:<name>@<offset>           local (parameter / variable)
//   <fileId>#macro:<name>[~n]                    macro
export function symbolKindFromId(id: string): string | null {
  const local = /\/(parameter|variable):[^/]*@\d+$/.exec(id);
  if (local) return local[1];
  const m = /#(\w+):/.exec(id);
  return m ? m[1] : null;
}

export function tokenTypeFor(id: string): SemanticTokenType | null {
  const kind = symbolKindFromId(id);
  switch (kind) {
    case "struct": return "struct";
    case "typedef":
    case "cbuffer": return "type";
    case "function": return /#function:[^(]*\./.test(id) ? "method" : "function";
    case "field": return "property";
    case "parameter": return "parameter";
    case "variable": return "variable";
    case "macro": return "macro";
    default: return null;
  }
}

export type IndexUnit = {
  refs: string[];
  occurrences: Array<[number, number, number, number, number, string?]>; // line, col, length, refIndex, role, profile mask
  macroOccurrences: Array<[number, number, number, number, number, string?]>;
};

export type SemanticToken = { line: number; col: number; length: number; type: SemanticTokenType; modifiers: number };

export function semanticTokensFromIndexUnit(unit: IndexUnit): SemanticToken[] {
  const out: SemanticToken[] = [];
  const push = (entry: IndexUnit["occurrences"][number]) => {
    const [line, col, length, ref, role] = entry;
    const type = tokenTypeFor(unit.refs[ref]);
    if (!type) return;
    const declaration = role === ROLE_DECL ? 1 : 0;
    out.push({ line, col, length, type, modifiers: declaration });
  };
  unit.occurrences.forEach(push);
  for (const entry of unit.macroOccurrences) {
    if (entry[4] === ROLE_DECL || ROLE_MACRO_DECL_OR_USE.has(entry[4])) push(entry);
  }
  out.sort((a, b) => a.line - b.line || a.col - b.col);
  // one token per position (a macro name and an identifier can never share one, but be safe)
  return out.filter((t, i) => i === 0 || t.line !== out[i - 1].line || t.col !== out[i - 1].col);
}

// Monaco / LSP relative encoding: [deltaLine, deltaStartChar, length, typeIndex, modifierBits]
// (lines and characters 0-based).
export function encodeSemanticTokens(tokens: SemanticToken[]): number[] {
  const data: number[] = [];
  let prevLine = 0;
  let prevChar = 0;
  for (const t of tokens) {
    const line = t.line - 1;
    const char = t.col - 1;
    const deltaLine = line - prevLine;
    data.push(deltaLine, deltaLine === 0 ? char - prevChar : char, t.length, SEMANTIC_TOKEN_TYPES.indexOf(t.type), t.modifiers);
    prevLine = line;
    prevChar = char;
  }
  return data;
}
