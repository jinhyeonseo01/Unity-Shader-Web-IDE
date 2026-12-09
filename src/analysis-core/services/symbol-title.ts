// The one-line title of a declaration: hover in the editor (from a unit or
// from Index v5 rows), the symbol search and the static symbol pages all show
// it, so they say the same thing for the same declaration.

/**
 * `type`: the declared type (a keyword: its `#pragma` directive). `params`: a
 * function's parameter list with names, `(half3 fragColor, half fogFactor)`,
 * or `(...)` for a function-like macro; null when there is none.
 */
export function symbolTitle(kind: string, name: string, type: string | null, params: string | null): string {
  if (kind === "function") return `${type} ${name}${params ?? "()"}`;
  if (kind === "macro") return `#define ${name}${params ?? ""}`;
  if (kind === "keyword") return `#pragma ${type} ${name}`;
  if (kind === "struct" || kind === "cbuffer") return `${kind} ${name}`;
  return `${type ?? ""} ${name}`.trim();
}
