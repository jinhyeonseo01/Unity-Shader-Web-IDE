export type ViewerV2WorkbenchPageId = "code" | "edit" | "index" | "docs";

export type ViewerV2WorkbenchPage = {
  pageId: ViewerV2WorkbenchPageId;
  label: string;
  description: string;
};

export const VIEWER_V2_WORKBENCH_PAGE_IDS: ViewerV2WorkbenchPageId[] = ["code", "edit", "index", "docs"];

export type ViewerV2WorkbenchState = {
  openTabFileIds: string[];
  activeTabFileId: string | null;
  activePageId: ViewerV2WorkbenchPageId;
};

export function createInitialWorkbenchState(): ViewerV2WorkbenchState {
  return {
    openTabFileIds: [],
    activeTabFileId: null,
    activePageId: "code",
  };
}
