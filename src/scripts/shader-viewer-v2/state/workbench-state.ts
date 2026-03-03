export type ViewerV2WorkbenchPageId = "code" | "edit" | "docs";

export type ViewerV2WorkbenchPage = {
  pageId: ViewerV2WorkbenchPageId;
  label: string;
  description: string;
};

export const VIEWER_V2_WORKBENCH_PAGES: ViewerV2WorkbenchPage[] = [
  {
    pageId: "code",
    label: "Shader Viewer",
    description: "Browse URP/Core generated shader sources.",
  },
  {
    pageId: "edit",
    label: "Workspaces",
    description: "Edit virtual shader workspace with folder/file and zip tools.",
  },
  {
    pageId: "docs",
    label: "Documents",
    description: "Read IDE help docs rendered from markdown.",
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
