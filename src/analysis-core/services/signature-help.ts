// Signature help at a cursor (plan §9 7l): the call the cursor is in, the
// overloads of the called name, the parameter being typed, and the overload
// that fits the arguments typed so far.
//
// The call is found on the lexed source text, not the preprocessed tokens:
// parentheses and commas in comments and strings do not count, and a call
// written through a macro is seen as written.

import { lex } from "../lexer/lexer";
import type { Token } from "../lexer/tokens";
import type { SourceFile } from "../text/source-file";
import type { BoundSymbol } from "../bind/binder";
import { conversionCost, typeToString } from "../types/type";
import type { UnitServices } from "./services";

/** `parameters`: [start, end) of each parameter in `label`, so the editor
 *  highlights the right one even when two read the same (`float, float`). */
export type SignatureInfo = { label: string; parameters: Array<[number, number]> };
export type SignatureHelp = { signatures: SignatureInfo[]; activeSignature: number; activeParameter: number };

/** The call around `offset`: its name and the arguments typed so far (the last one is being typed). */
export type EnclosingCall = { name: string; nameStart: number; args: Token[][] };

const STATEMENT_END = new Set([";", "{", "}"]);

export function enclosingCall(file: SourceFile, offset: number): EnclosingCall | null {
  const tokens = lex(file, { end: offset }).filter((t) => t.kind !== "eof" && t.end <= offset);
  let depth = 0;
  let open = -1;
  for (let i = tokens.length - 1; i >= 0; i -= 1) {
    const t = tokens[i];
    if (t.kind === "hash") return null; // a directive line
    if (t.kind !== "punct") continue;
    if (t.text === ")" || t.text === "]") depth += 1;
    else if (t.text === "(" || t.text === "[") {
      if (depth === 0) {
        if (t.text === "[") return null; // inside an index, not an argument list
        open = i;
        break;
      }
      depth -= 1;
    } else if (depth === 0 && STATEMENT_END.has(t.text)) return null;
  }
  const nameToken = tokens[open - 1];
  if (open < 0 || nameToken?.kind !== "identifier") return null;
  const args: Token[][] = [[]];
  depth = 0;
  for (const t of tokens.slice(open + 1)) {
    if (t.kind === "punct" && (t.text === "(" || t.text === "[")) depth += 1;
    else if (t.kind === "punct" && (t.text === ")" || t.text === "]")) depth -= 1;
    if (depth === 0 && t.kind === "punct" && t.text === ",") args.push([]);
    else args[args.length - 1].push(t);
  }
  return { name: nameToken.text, nameStart: nameToken.start, args };
}

function functionSignature(s: BoundSymbol): SignatureInfo {
  let label = `${typeToString(s.type)} ${s.name}(`;
  const parameters: Array<[number, number]> = [];
  s.params!.labels.forEach((p, k) => {
    if (k > 0) label += ", ";
    parameters.push([label.length, label.length + p.length]);
    label += p;
  });
  return { label: `${label})`, parameters };
}

export function signatureHelp(services: UnitServices, fileId: string, offset: number): SignatureHelp | null {
  const file = services.unit.result.files.get(fileId);
  if (!file) return null;
  const call = enclosingCall(file, offset);
  if (!call) return null;
  const symbols = [...services.unit.bound.symbols.values()];
  // One entry per parameter list (a function declared and then defined is one).
  const seen = new Set<string>();
  const overloads = symbols.filter((s) => {
    if (s.kind !== "function" || s.name !== call.name || !s.params) return false;
    const key = s.params.types.map((t) => t.key).join(",");
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
  if (overloads.length === 0) return null;
  const activeParameter = call.args.length - 1;

  // Types of the arguments already typed: a plain name of a variable declared before the cursor.
  const typeOfArg = (arg: Token[]) => {
    if (arg.length !== 1 || arg[0].kind !== "identifier") return null;
    const decls = symbols.filter((s) => s.name === arg[0].text && (s.kind === "variable" || s.kind === "parameter")
      && (s.location.fileId !== fileId || s.location.start < offset));
    return decls.length ? decls[decls.length - 1].type : null;
  };
  const argTypes = call.args.slice(0, -1).map(typeOfArg);
  const fits = (s: BoundSymbol) => s.params!.types.length > activeParameter
    && argTypes.every((t, k) => !t || conversionCost(t, s.params!.types[k]) < Infinity);
  const exact = overloads.findIndex((s) => fits(s) && argTypes.every((t, k) => !t || conversionCost(t, s.params!.types[k]) === 0));
  const activeSignature = exact >= 0 ? exact : Math.max(0, overloads.findIndex(fits));
  return { signatures: overloads.map(functionSignature), activeSignature, activeParameter };
}
