// Selected keywords as the user toggles them. A keyword group allows one
// option at a time (Unity), so enabling a keyword turns off the keywords it
// is exclusive with (index `keywords.json`, built from the packages' pragmas).

/** Keyword catalog row from the index: [name, directives, shaderCount, exclusive]. */
export type KeywordCatalogRow = [string, string[], number, string[]];

export type KeywordCatalog = {
  has(name: string): boolean;
  exclusiveOf(name: string): readonly string[];
};

export function createKeywordCatalog(rows: readonly KeywordCatalogRow[]): KeywordCatalog {
  const byName = new Map(rows.map((row) => [row[0], row]));
  return {
    has: (name) => byName.has(name),
    exclusiveOf: (name) => byName.get(name)?.[3] ?? [],
  };
}

/** The selection after toggling `name`: off if it was on; else on, and its exclusive keywords off. */
export function toggleKeyword(enabled: Iterable<string>, name: string, catalog: KeywordCatalog | null): Set<string> {
  const next = new Set(enabled);
  if (next.has(name)) {
    next.delete(name);
    return next;
  }
  for (const other of catalog?.exclusiveOf(name) ?? []) next.delete(other);
  next.add(name);
  return next;
}

/** Pairs of selected keywords that cannot be enabled together. */
export function exclusiveConflicts(enabled: Iterable<string>, catalog: KeywordCatalog): Array<[string, string]> {
  const selected = [...new Set(enabled)].sort();
  const set = new Set(selected);
  const out: Array<[string, string]> = [];
  for (const name of selected) {
    for (const other of catalog.exclusiveOf(name)) if (name < other && set.has(other)) out.push([name, other]);
  }
  return out;
}
