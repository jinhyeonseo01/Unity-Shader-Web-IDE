import { isNarrowLayout } from "../ui/narrow-layout";

export type ViewerV2UiState = {
  filesCollapsed: boolean;
  outlineCollapsed: boolean;
  filesQuery: string;
  isEditable: boolean;
};

export function parseCollapsedDataset(value: string | null | undefined, fallback: boolean): boolean {
  if (typeof value !== "string" || value.trim() === "") return fallback;
  const normalized = value.trim().toLowerCase();
  if (normalized === "true" || normalized === "1") return true;
  if (normalized === "false" || normalized === "0") return false;
  return fallback;
}

export function createInitialUiState(root: HTMLElement): ViewerV2UiState {
  // Narrow screens start with the file panel collapsed: it stacks above the
  // editor there and would take the whole screen (2026-11-27).
  const narrow = isNarrowLayout();
  return {
    filesCollapsed: narrow || parseCollapsedDataset(root.dataset.initialFilesCollapsed, false),
    outlineCollapsed: parseCollapsedDataset(root.dataset.initialOutlineCollapsed, true),
    filesQuery: "",
    // Viewer V2 defaults to view mode; only Workspaces page can effectively apply this override.
    isEditable: parseCollapsedDataset(root.dataset.initialEditable, false),
  };
}
