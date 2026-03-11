import type { PreprocessActiveDefine } from "../types";

export type DefineTable = Map<string, PreprocessActiveDefine>;

let defineTableFingerprintCache = new WeakMap<DefineTable, string>();

export function cloneActiveDefineTable(table: DefineTable): DefineTable {
  const next: DefineTable = new Map();
  for (const [name, descriptor] of table) {
    next.set(name, {
      ...descriptor,
      parameters: descriptor.parameters ? [...descriptor.parameters] : null,
    });
  }
  const cachedFingerprint = defineTableFingerprintCache.get(table);
  if (cachedFingerprint) {
    defineTableFingerprintCache.set(next, cachedFingerprint);
  }
  return next;
}

export function applyActiveDefine(
  activeDefineTable: DefineTable,
  defines: Set<string>,
  descriptor: PreprocessActiveDefine,
): void {
  const name = String(descriptor.name || "").trim();
  if (!name) return;
  defineTableFingerprintCache.delete(activeDefineTable);
  activeDefineTable.set(name, {
    ...descriptor,
    name,
    parameters: descriptor.parameters ? [...descriptor.parameters] : null,
  });
  defines.add(name);
}

export function removeActiveDefine(
  activeDefineTable: DefineTable,
  defines: Set<string>,
  name: string,
): void {
  const normalized = String(name || "").trim();
  if (!normalized) return;
  defineTableFingerprintCache.delete(activeDefineTable);
  activeDefineTable.delete(normalized);
  defines.delete(normalized);
}

export function createInitialDefineState(externalDefines: Iterable<string> | null | undefined): {
  externalDefineNames: Set<string>;
  activeDefineTable: DefineTable;
} {
  const externalDefineNames = new Set<string>();
  const activeDefineTable: DefineTable = new Map();
  const defines = new Set<string>();
  for (const rawDefine of externalDefines || []) {
    const name = String(rawDefine || "").trim();
    if (!name) continue;
    externalDefineNames.add(name);
    applyActiveDefine(activeDefineTable, defines, {
      name,
      source: "external",
      kind: "external",
      originFileId: null,
      line: null,
      guardExpr: null,
      replacementText: null,
      parameters: null,
    });
  }
  return {
    externalDefineNames,
    activeDefineTable,
  };
}

export function fingerprintActiveDefineTable(activeDefineTable: DefineTable): string {
  const cached = defineTableFingerprintCache.get(activeDefineTable);
  if (cached) {
    return cached;
  }
  const fingerprint = [...activeDefineTable.entries()]
    .sort(([left], [right]) => left.localeCompare(right, "en", { sensitivity: "base" }))
    .map(([, descriptor]) => [
      descriptor.name,
      descriptor.source,
      descriptor.kind,
      descriptor.originFileId || "",
      descriptor.line ?? "",
      descriptor.guardExpr || "",
      descriptor.replacementText || "",
      descriptor.parameters?.join(",") || "",
    ].join("|"))
    .join("\u001f");
  defineTableFingerprintCache.set(activeDefineTable, fingerprint);
  return fingerprint;
}

export function clearDefineTableFingerprintCache(): void {
  defineTableFingerprintCache = new WeakMap<DefineTable, string>();
}
