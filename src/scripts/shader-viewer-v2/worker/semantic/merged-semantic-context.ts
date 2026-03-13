import type { ViewerV2AnalysisContextOverlay, ViewerV2Symbol } from "../../types";
import type { IndexStore } from "../index-store";
import type { DocumentIndex } from "../types";
import type { ReachableTypeNameBuckets } from "./intellisense-context";

export type MergedSemanticContext = {
  typeBuckets: ReachableTypeNameBuckets;
  macroNames: Set<string>;
};

type BuildMergedSemanticContextArgs = {
  store: IndexStore;
  doc: DocumentIndex;
  reachableTypeBuckets: ReachableTypeNameBuckets;
  reachableMacroNames: ReadonlySet<string>;
  overlayReachableFileIds: ReadonlySet<string>;
  overlayDocuments: readonly DocumentIndex[];
  analysisOverlay: ViewerV2AnalysisContextOverlay | null | undefined;
};

function createEmptyReachableTypeNameBuckets(): ReachableTypeNameBuckets {
  return {
    allNames: new Set<string>(),
    structNames: new Set<string>(),
    aliasOrCbufferNames: new Set<string>(),
  };
}

function pushTypeName(
  buckets: ReachableTypeNameBuckets,
  kind: ViewerV2Symbol["kind"],
  value: string | null | undefined,
): void {
  const normalized = String(value || "").trim().toLowerCase();
  if (!normalized) return;
  buckets.allNames.add(normalized);
  if (kind === "struct") buckets.structNames.add(normalized);
  if (kind === "type-alias" || kind === "cbuffer") buckets.aliasOrCbufferNames.add(normalized);
}

function mergeTypeBuckets(
  target: ReachableTypeNameBuckets,
  source: ReachableTypeNameBuckets,
): void {
  for (const name of source.allNames) target.allNames.add(name);
  for (const name of source.structNames) target.structNames.add(name);
  for (const name of source.aliasOrCbufferNames) target.aliasOrCbufferNames.add(name);
}

function pushMacroName(target: Set<string>, value: string | null | undefined): void {
  const normalized = String(value || "").trim().toLowerCase();
  if (normalized) target.add(normalized);
}

export function buildMergedSemanticContext(args: BuildMergedSemanticContextArgs): MergedSemanticContext {
  const typeBuckets = createEmptyReachableTypeNameBuckets();
  mergeTypeBuckets(typeBuckets, args.reachableTypeBuckets);
  const macroNames = new Set<string>(args.reachableMacroNames);

  for (const overlayFileId of args.overlayReachableFileIds) {
    for (const symbol of args.store.getDomainSymbolsByFileId("type", overlayFileId)) {
      if (symbol.kind !== "struct" && symbol.kind !== "type-alias" && symbol.kind !== "cbuffer") continue;
      pushTypeName(typeBuckets, symbol.kind, symbol.name);
    }
    for (const symbol of args.store.getDomainSymbolsByFileId("macro", overlayFileId)) {
      if (symbol.kind !== "macro") continue;
      pushMacroName(macroNames, symbol.name);
    }
  }

  for (const overlayDoc of args.overlayDocuments) {
    for (const symbol of overlayDoc.symbols) {
      if (symbol.kind === "struct" || symbol.kind === "type-alias" || symbol.kind === "cbuffer") {
        pushTypeName(typeBuckets, symbol.kind, symbol.name);
        continue;
      }
      if (symbol.kind === "macro") {
        pushMacroName(macroNames, symbol.name);
      }
    }
    for (const defineName of overlayDoc.preprocess.defines) {
      pushMacroName(macroNames, defineName);
    }
    for (const externalDefineName of overlayDoc.preprocess.externalDefines) {
      pushMacroName(macroNames, externalDefineName);
    }
  }

  for (const defineName of args.doc.preprocess.defines) {
    pushMacroName(macroNames, defineName);
  }
  for (const externalDefineName of args.doc.preprocess.externalDefines) {
    pushMacroName(macroNames, externalDefineName);
  }
  for (const externalMacroName of args.store.getExternalMacros()) {
    pushMacroName(macroNames, externalMacroName);
  }
  for (const extraMacroName of args.analysisOverlay?.extraMacros || []) {
    pushMacroName(macroNames, extraMacroName);
  }

  return {
    typeBuckets,
    macroNames,
  };
}
