import type {
  ViewerV2AnalysisContextOverlay,
  ViewerV2Binding,
  ViewerV2Symbol,
  ViewerV2TypeRef,
} from "../../types";
import { normalizeAnalysisBridgeHostContext } from "../../shared/analysis-bridge-host-context";
import { buildIncludeLookup } from "../include-graph-utils";
import { IndexStore } from "../index-store";
import type { DocumentIndex } from "../types";
import {
  collectKnownTypeSet,
  collectReachableFileIds,
  collectReachableMacroNameSet,
  collectReachableTypeNameBuckets,
  type ReachableTypeNameBuckets,
} from "./intellisense-context";
import { collectScopeChain, findInnermostScope } from "./scope-graph";

export type IdentifierResolverContext = {
  includeTargets: Set<string>;
  openIncludeDocuments: DocumentIndex[];
  openIncludeBindingsByName: Map<string, ViewerV2Binding[]>;
  projectBindingsByName: Map<string, ViewerV2Binding[]>;
};

export type IntelliSenseRequestMemo = {
  scopeChainByLine: Map<number, string[]>;
  typeRefIdByTypeName: Map<string, string | null>;
  runtimeTypeRefById: Map<string, ViewerV2TypeRef | null>;
  bestFunctionSymbolByNameAndLine: Map<string, ViewerV2Symbol | null>;
  structFieldTypeByStructAndMember: Map<string, string | null>;
  structFieldSymbolsByTypeRefId: Map<string, ViewerV2Symbol[]>;
};

export type BridgeAncestorEdgeInfo = {
  childFileId: string;
  includeLine: number;
  distance: number;
};

export type MergedSemanticContext = {
  typeBuckets: ReachableTypeNameBuckets;
  macroNames: Set<string>;
};

export type IntelliSenseRequestContext = {
  store: IndexStore;
  fileId: string;
  doc: DocumentIndex;
  baseIncludeTargets: Set<string>;
  includeTargets: Set<string>;
  overlayReachableFileIds: Set<string>;
  openIncludeDocuments: DocumentIndex[];
  analysisOverlay: {
    input: ViewerV2AnalysisContextOverlay | null;
    overlayDocuments: DocumentIndex[];
    overlaySymbolsById: Map<string, ViewerV2Symbol>;
    overlaySymbolsByName: Map<string, ViewerV2Symbol[]>;
  };
  includeLookup: ReturnType<typeof buildIncludeLookup>;
  knownFileIds: Set<string>;
  knownFiles: string[];
  bridgeAncestorFileIds: Set<string>;
  bridgeAncestorEdgesByFileId: Map<string, BridgeAncestorEdgeInfo[]>;
  bridgeVisiblePrefixLinesByFileId: Map<string, number[]>;
  bridgeFileDistanceByFileId: Map<string, number>;
  isBridgeAncestorFile: (fileId: string) => boolean;
  identifierResolverContext: IdentifierResolverContext;
  reachableTypeBuckets: ReachableTypeNameBuckets;
  reachableMacroNames: Set<string>;
  mergedSemanticContext: MergedSemanticContext;
  knownTypeSet: Set<string>;
  memo: IntelliSenseRequestMemo;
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

export function createIntelliSenseRequestContext(
  store: IndexStore,
  fileId: string,
  analysisOverlay?: ViewerV2AnalysisContextOverlay | null,
): IntelliSenseRequestContext | null {
  const doc = store.getDocument(fileId);
  if (!doc) return null;

  const baseIncludeTargets = collectReachableFileIds(store, fileId);
  const includeTargets = new Set<string>(baseIncludeTargets);
  const overlayReachableFileIds = new Set<string>();
  for (const extraFileId of analysisOverlay?.extraReachableFileIds || []) {
    const normalized = String(extraFileId || "").trim();
    if (!normalized || normalized === fileId) continue;
    includeTargets.add(normalized);
    overlayReachableFileIds.add(normalized);
  }
  const openIncludeDocuments = store.getOpenDocuments()
    .filter((openDoc) => openDoc.fileId !== doc.fileId && includeTargets.has(openDoc.fileId));
  const overlayDocuments = [...new Set(
    (analysisOverlay?.extraReachableFileIds || [])
      .map((extraFileId) => String(extraFileId || "").trim())
      .filter((extraFileId) => !!extraFileId && extraFileId !== doc.fileId),
  )]
    .map((extraFileId) => store.getDocument(extraFileId))
    .filter((overlayDoc): overlayDoc is DocumentIndex => !!overlayDoc);
  const overlaySymbolsById = new Map<string, ViewerV2Symbol>();
  const overlaySymbolsByName = new Map<string, ViewerV2Symbol[]>();
  for (const overlayDoc of overlayDocuments) {
    for (const symbol of overlayDoc.symbols) {
      overlaySymbolsById.set(symbol.symbolId, symbol);
      const byName = overlaySymbolsByName.get(symbol.name) || [];
      byName.push(symbol);
      overlaySymbolsByName.set(symbol.name, byName);
    }
  }
  const knownFileIds = new Set<string>(store.getConfig().files.map((file) => file.fileId));
  for (const openDoc of store.getOpenDocuments()) {
    knownFileIds.add(openDoc.fileId);
  }
  const hostContext = normalizeAnalysisBridgeHostContext(analysisOverlay?.hostContext || null);
  const bridgeAncestorFileIds = new Set<string>();
  const bridgeAncestorEdgesByFileId = new Map<string, BridgeAncestorEdgeInfo[]>();
  const bridgeVisiblePrefixLinesByFileId = new Map<string, number[]>();
  const bridgeFileDistanceByFileId = new Map<string, number>();
  if (hostContext?.ownerFileId === fileId) {
    for (const chain of hostContext.bridgeIncludeChains) {
      for (let index = 0; index < chain.edges.length; index += 1) {
        const edge = chain.edges[index];
        if (!edge.ancestorFileId || !edge.childFileId || edge.includeLine <= 0) {
          continue;
        }
        bridgeAncestorFileIds.add(edge.ancestorFileId);
        const edgeInfo = bridgeAncestorEdgesByFileId.get(edge.ancestorFileId) || [];
        edgeInfo.push({
          childFileId: edge.childFileId,
          includeLine: edge.includeLine,
          distance: chain.edges.length - index,
        });
        bridgeAncestorEdgesByFileId.set(edge.ancestorFileId, edgeInfo);
        const prefixLines = bridgeVisiblePrefixLinesByFileId.get(edge.ancestorFileId) || [];
        prefixLines.push(edge.includeLine);
        bridgeVisiblePrefixLinesByFileId.set(edge.ancestorFileId, prefixLines);
        const previousDistance = bridgeFileDistanceByFileId.get(edge.ancestorFileId);
        const nextDistance = chain.edges.length - index;
        if (previousDistance === undefined || nextDistance < previousDistance) {
          bridgeFileDistanceByFileId.set(edge.ancestorFileId, nextDistance);
        }
      }
    }
  }
  for (const [ancestorFileId, prefixLines] of bridgeVisiblePrefixLinesByFileId) {
    bridgeVisiblePrefixLinesByFileId.set(ancestorFileId, [...new Set(prefixLines)].sort((a, b) => a - b));
  }
  let reachableTypeBucketsCache: ReachableTypeNameBuckets | null = null;
  let reachableMacroNamesCache: Set<string> | null = null;
  let mergedSemanticContextCache: MergedSemanticContext | null = null;
  let knownTypeSetCache: Set<string> | null = null;

  return {
    store,
    fileId,
    doc,
    baseIncludeTargets,
    includeTargets,
    overlayReachableFileIds,
    openIncludeDocuments,
    analysisOverlay: {
      input: analysisOverlay || null,
      overlayDocuments,
      overlaySymbolsById,
      overlaySymbolsByName,
    },
    includeLookup: buildIncludeLookup(store.getConfig().includeGraph || [], fileId),
    knownFileIds,
    knownFiles: [...knownFileIds],
    bridgeAncestorFileIds,
    bridgeAncestorEdgesByFileId,
    bridgeVisiblePrefixLinesByFileId,
    bridgeFileDistanceByFileId,
    isBridgeAncestorFile(candidateFileId) {
      return bridgeAncestorFileIds.has(String(candidateFileId || "").trim());
    },
    identifierResolverContext: {
      includeTargets,
      openIncludeDocuments,
      openIncludeBindingsByName: new Map<string, ViewerV2Binding[]>(),
      projectBindingsByName: new Map<string, ViewerV2Binding[]>(),
    },
    get reachableTypeBuckets() {
      if (!reachableTypeBucketsCache) {
        reachableTypeBucketsCache = collectReachableTypeNameBuckets(store, doc);
      }
      return reachableTypeBucketsCache;
    },
    get reachableMacroNames() {
      if (!reachableMacroNamesCache) {
        reachableMacroNamesCache = collectReachableMacroNameSet(store, doc);
      }
      return reachableMacroNamesCache;
    },
    get mergedSemanticContext() {
      if (!mergedSemanticContextCache) {
        const typeBuckets = createEmptyReachableTypeNameBuckets();
        mergeTypeBuckets(typeBuckets, this.reachableTypeBuckets);
        const macroNames = new Set<string>(this.reachableMacroNames);

        for (const overlayFileId of overlayReachableFileIds) {
          for (const symbol of store.getDomainSymbolsByFileId("type", overlayFileId)) {
            if (symbol.kind !== "struct" && symbol.kind !== "type-alias" && symbol.kind !== "cbuffer") continue;
            pushTypeName(typeBuckets, symbol.kind, symbol.name);
          }
          for (const symbol of store.getDomainSymbolsByFileId("macro", overlayFileId)) {
            if (symbol.kind !== "macro") continue;
            pushMacroName(macroNames, symbol.name);
          }
        }

        for (const overlayDoc of overlayDocuments) {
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

        for (const defineName of doc.preprocess.defines) {
          pushMacroName(macroNames, defineName);
        }
        for (const externalDefineName of doc.preprocess.externalDefines) {
          pushMacroName(macroNames, externalDefineName);
        }
        for (const externalMacroName of store.getExternalMacros()) {
          pushMacroName(macroNames, externalMacroName);
        }
        for (const extraMacroName of analysisOverlay?.extraMacros || []) {
          pushMacroName(macroNames, extraMacroName);
        }

        mergedSemanticContextCache = {
          typeBuckets,
          macroNames,
        };
      }
      return mergedSemanticContextCache;
    },
    get knownTypeSet() {
      if (!knownTypeSetCache) {
        knownTypeSetCache = collectKnownTypeSet(store, doc);
      }
      return knownTypeSetCache;
    },
    memo: {
      scopeChainByLine: new Map<number, string[]>(),
      typeRefIdByTypeName: new Map<string, string | null>(),
      runtimeTypeRefById: new Map<string, ViewerV2TypeRef | null>(),
      bestFunctionSymbolByNameAndLine: new Map<string, ViewerV2Symbol | null>(),
      structFieldTypeByStructAndMember: new Map<string, string | null>(),
      structFieldSymbolsByTypeRefId: new Map<string, ViewerV2Symbol[]>(),
    },
  };
}

export function getRequestScopeChain(context: IntelliSenseRequestContext, line: number): string[] {
  const cached = context.memo.scopeChainByLine.get(line);
  if (cached) return cached;

  const scope = findInnermostScope(context.doc.localScopes, line);
  const scopeChain = collectScopeChain(context.doc.localScopes, scope?.scopeId || null);
  context.memo.scopeChainByLine.set(line, scopeChain);
  return scopeChain;
}
