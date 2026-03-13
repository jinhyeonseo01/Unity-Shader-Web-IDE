export type AnalysisBridgeHostProgramResolution = "none" | "auto" | "manual" | "all" | "ambiguous";

export type AnalysisBridgeIncludeChainEdge = {
  ancestorFileId: string;
  childFileId: string;
  includeLine: number;
};

export type AnalysisBridgeIncludeChain = {
  blockId: string | null;
  edges: AnalysisBridgeIncludeChainEdge[];
};

export type AnalysisBridgeHostContext = {
  mode: "host-bridge";
  ownerFileId: string;
  hostShaderFileId: string | null;
  hostProgramBlockId: string | null;
  hostProgramBlockIds: string[];
  hostProgramResolution: AnalysisBridgeHostProgramResolution;
  includeAllHostPrograms: boolean;
  manualExtraFileIds: string[];
  bridgeIncludeChains: AnalysisBridgeIncludeChain[];
};

function normalizeString(value: unknown): string {
  return String(value || "").trim();
}

function normalizeStringArray(values: unknown): string[] {
  return [...new Set(
    (Array.isArray(values) ? values : [])
      .map(normalizeString)
      .filter(Boolean),
  )];
}

function normalizeIncludeLine(value: unknown): number {
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) {
    return 0;
  }
  return Math.max(0, Math.trunc(numeric));
}

export function normalizeAnalysisBridgeIncludeChains(value: unknown): AnalysisBridgeIncludeChain[] {
  const chains = Array.isArray(value) ? value : [];
  const out: AnalysisBridgeIncludeChain[] = [];
  for (const chain of chains) {
    const blockId = normalizeString((chain as { blockId?: unknown } | null)?.blockId) || null;
    const candidateEdges = (chain as { edges?: unknown[] } | null)?.edges;
    const rawEdges: unknown[] = Array.isArray(candidateEdges)
      ? candidateEdges
      : [];
    const edges: AnalysisBridgeIncludeChainEdge[] = [];
    for (const rawEdge of rawEdges) {
      const ancestorFileId = normalizeString((rawEdge as { ancestorFileId?: unknown } | null)?.ancestorFileId);
      const childFileId = normalizeString((rawEdge as { childFileId?: unknown } | null)?.childFileId);
      const includeLine = normalizeIncludeLine((rawEdge as { includeLine?: unknown } | null)?.includeLine);
      if (!ancestorFileId || !childFileId || includeLine <= 0) {
        continue;
      }
      edges.push({
        ancestorFileId,
        childFileId,
        includeLine,
      });
    }
    if (edges.length === 0) {
      continue;
    }
    out.push({
      blockId,
      edges,
    });
  }
  return out;
}

export function normalizeAnalysisBridgeHostContext(value: unknown): AnalysisBridgeHostContext | null {
  if (!value || typeof value !== "object") {
    return null;
  }
  const mode = normalizeString((value as { mode?: unknown }).mode);
  if (mode !== "host-bridge") {
    return null;
  }
  const ownerFileId = normalizeString((value as { ownerFileId?: unknown }).ownerFileId);
  if (!ownerFileId) {
    return null;
  }
  const hostProgramResolution = normalizeString(
    (value as { hostProgramResolution?: unknown }).hostProgramResolution,
  ) as AnalysisBridgeHostProgramResolution;
  const bridgeIncludeChains = normalizeAnalysisBridgeIncludeChains(
    (value as { bridgeIncludeChains?: unknown }).bridgeIncludeChains,
  );
  return {
    mode: "host-bridge",
    ownerFileId,
    hostShaderFileId: normalizeString((value as { hostShaderFileId?: unknown }).hostShaderFileId) || null,
    hostProgramBlockId: normalizeString((value as { hostProgramBlockId?: unknown }).hostProgramBlockId) || null,
    hostProgramBlockIds: normalizeStringArray((value as { hostProgramBlockIds?: unknown }).hostProgramBlockIds),
    hostProgramResolution: (
      hostProgramResolution === "auto"
      || hostProgramResolution === "manual"
      || hostProgramResolution === "all"
      || hostProgramResolution === "ambiguous"
      || hostProgramResolution === "none"
    ) ? hostProgramResolution : "none",
    includeAllHostPrograms: (value as { includeAllHostPrograms?: unknown }).includeAllHostPrograms === true,
    manualExtraFileIds: normalizeStringArray((value as { manualExtraFileIds?: unknown }).manualExtraFileIds),
    bridgeIncludeChains,
  };
}
