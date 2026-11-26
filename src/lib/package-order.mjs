// Display order of the package scopes (plan §9 R3): URP first, its config
// package next, then Core, then the built-in CGIncludes. Below the scope,
// lists stay in name order. Display only: the index keeps its own file order.

export const PACKAGE_SCOPE_ORDER = ["URP", "URP_CONFIG", "CORE", "BUILTIN"];

/** Position of an id's scope (`<URP>/...`, `<CORE>`), unknown scopes last. */
export function packageRank(id) {
  const scope = /^<([A-Z_]+)>/.exec(String(id))?.[1];
  const rank = scope ? PACKAGE_SCOPE_ORDER.indexOf(scope) : -1;
  return rank < 0 ? PACKAGE_SCOPE_ORDER.length : rank;
}

/** Comparator by scope only; combine with a name comparator (`|| ...`). */
export const comparePackageOrder = (a, b) => packageRank(a) - packageRank(b);
