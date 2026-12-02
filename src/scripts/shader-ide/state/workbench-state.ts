export type ViewerV2WorkbenchPageId = "code" | "edit" | "index" | "graph" | "docs";

export type ViewerV2WorkbenchSurfaceMode = "code" | "index" | "graph" | "docs";

export type ViewerV2WorkbenchPageMode = {
  isEditPage: boolean;
  isCodeSurface: boolean;
  isIndexSurface: boolean;
  isGraphSurface: boolean;
  isDocsSurface: boolean;
  surfaceMode: ViewerV2WorkbenchSurfaceMode;
};

export type ViewerV2WorkbenchPage = {
  pageId: ViewerV2WorkbenchPageId;
  label: string;
  description: string;
};

export const VIEWER_V2_WORKBENCH_PAGE_IDS: ViewerV2WorkbenchPageId[] = ["code", "edit", "index", "graph", "docs"];
const WORKBENCH_PAGE_ID_SET = new Set<ViewerV2WorkbenchPageId>(VIEWER_V2_WORKBENCH_PAGE_IDS);

const WORKBENCH_PAGE_ALIAS_MAP: Record<string, ViewerV2WorkbenchPageId> = {
  code: "code",
  viewer: "code",
  "shader-viewer": "code",
  edit: "edit",
  workspace: "edit",
  workspaces: "edit",
  index: "index",
  idx: "index",
  symbols: "index",
  "symbol-index": "index",
  graph: "graph",
  "reference-graph": "graph",
  refgraph: "graph",
  docs: "docs",
  document: "docs",
  documents: "docs",
};

export type ViewerV2WorkbenchState = {
  openTabFileIds: string[];
  activeTabFileId: string | null;
  activePageId: ViewerV2WorkbenchPageId;
};

export function parseViewerV2WorkbenchPageId(value: unknown): ViewerV2WorkbenchPageId | null {
  const normalized = String(value || "").trim().toLowerCase();
  if (!normalized) return null;
  const aliased = WORKBENCH_PAGE_ALIAS_MAP[normalized];
  if (aliased) return aliased;
  return WORKBENCH_PAGE_ID_SET.has(normalized as ViewerV2WorkbenchPageId)
    ? (normalized as ViewerV2WorkbenchPageId)
    : null;
}

export function isEditorWorkbenchPageId(
  pageId: ViewerV2WorkbenchPageId,
): pageId is Extract<ViewerV2WorkbenchPageId, "code" | "edit"> {
  return pageId === "code" || pageId === "edit";
}

export function resolveViewerV2WorkbenchPageMode(pageId: ViewerV2WorkbenchPageId): ViewerV2WorkbenchPageMode {
  if (pageId === "index") {
    return {
      isEditPage: false,
      isCodeSurface: false,
      isIndexSurface: true,
      isGraphSurface: false,
      isDocsSurface: false,
      surfaceMode: "index",
    };
  }
  if (pageId === "graph") {
    return {
      isEditPage: false,
      isCodeSurface: false,
      isIndexSurface: false,
      isGraphSurface: true,
      isDocsSurface: false,
      surfaceMode: "graph",
    };
  }
  if (pageId === "docs") {
    return {
      isEditPage: false,
      isCodeSurface: false,
      isIndexSurface: false,
      isGraphSurface: false,
      isDocsSurface: true,
      surfaceMode: "docs",
    };
  }
  return {
    isEditPage: pageId === "edit",
    isCodeSurface: true,
    isIndexSurface: false,
    isGraphSurface: false,
    isDocsSurface: false,
    surfaceMode: "code",
  };
}

export function createInitialWorkbenchState(): ViewerV2WorkbenchState {
  return {
    openTabFileIds: [],
    activeTabFileId: null,
    activePageId: "code",
  };
}
