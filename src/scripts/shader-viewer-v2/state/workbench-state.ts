export type ViewerV2WorkbenchPageId = "code" | "symbols" | "shortcuts";

export type ViewerV2WorkbenchPage = {
  pageId: ViewerV2WorkbenchPageId;
  label: string;
  description: string;
};

export const VIEWER_V2_WORKBENCH_PAGES: ViewerV2WorkbenchPage[] = [
  {
    pageId: "code",
    label: "Code",
    description: "Open files and edit shader sources.",
  },
  {
    pageId: "symbols",
    label: "Symbols",
    description: "Project-wide symbol index status.",
  },
  {
    pageId: "shortcuts",
    label: "Shortcuts",
    description: "Keyboard command reference.",
  },
];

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

