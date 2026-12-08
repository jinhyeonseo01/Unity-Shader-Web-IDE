import { getViewerText, type ViewerLocale } from "../i18n";
import { Download, FolderInput, Link, SquareX, Waypoints, X } from "lucide";
import type { ContextMenuAction } from "../../shared/ui/context-menu";
import type { IconNode } from "../../shared/ui/lucide-icon";

export type ViewerContextActionId =
  | "close-current-tab"
  | "close-all-tabs"
  | "copy-relative-path"
  | "export-file"
  | "localize-to-workspace"
  | "show-in-graph";

export type ViewerContextAction = ContextMenuAction<ViewerContextActionId>;

export function getViewerContextActions(
  locale: ViewerLocale,
  canLocalize: boolean,
  options?: {
    fileActionsEnabled?: boolean;
    tabActions?: {
      canCloseCurrentTab: boolean;
      canCloseAllTabs: boolean;
    };
  },
): ViewerContextAction[] {
  const fileActionsEnabled = options?.fileActionsEnabled ?? true;
  const actions: ViewerContextAction[] = [];
  if (options?.tabActions) {
    actions.push(
      {
        id: "close-current-tab",
        label: getViewerText(locale, "context.viewer.close-current-tab"),
        group: "tabs",
        icon: X as IconNode,
        enabled: options.tabActions.canCloseCurrentTab,
      },
      {
        id: "close-all-tabs",
        label: getViewerText(locale, "context.viewer.close-all-tabs"),
        group: "tabs",
        icon: SquareX as IconNode,
        enabled: options.tabActions.canCloseAllTabs,
      },
    );
  }
  if (fileActionsEnabled) {
    actions.push(
      {
        id: "show-in-graph",
        label: getViewerText(locale, "context.viewer.show-in-graph"),
        group: "open",
        icon: Waypoints as IconNode,
        enabled: true,
      },
      {
        id: "copy-relative-path",
        label: getViewerText(locale, "context.viewer.copy-relative-path"),
        group: "file",
        icon: Link as IconNode,
        enabled: true,
      },
      {
        id: "export-file",
        label: getViewerText(locale, "context.viewer.export-file"),
        group: "file",
        icon: Download as IconNode,
        enabled: true,
      },
      {
        id: "localize-to-workspace",
        label: getViewerText(locale, "context.viewer.localize-to-workspace"),
        group: "file",
        icon: FolderInput as IconNode,
        enabled: canLocalize,
      },
    );
  }
  return actions;
}
