import { getViewerV2Text, type ViewerV2Locale } from "../i18n";
import { showContextMenu } from "../../shared/ui/context-menu";

export type ViewerContextActionId =
  | "close-current-tab"
  | "close-all-tabs"
  | "copy-relative-path"
  | "export-file"
  | "localize-to-workspace";

export type ViewerContextAction = {
  id: ViewerContextActionId;
  label: string;
  enabled: boolean;
};

export function getViewerContextActions(
  locale: ViewerV2Locale,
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
        label: getViewerV2Text(locale, "context.viewer.close-current-tab"),
        enabled: options.tabActions.canCloseCurrentTab,
      },
      {
        id: "close-all-tabs",
        label: getViewerV2Text(locale, "context.viewer.close-all-tabs"),
        enabled: options.tabActions.canCloseAllTabs,
      },
    );
  }
  if (fileActionsEnabled) {
    actions.push(
      {
        id: "copy-relative-path",
        label: getViewerV2Text(locale, "context.viewer.copy-relative-path"),
        enabled: true,
      },
      {
        id: "export-file",
        label: getViewerV2Text(locale, "context.viewer.export-file"),
        enabled: true,
      },
      {
        id: "localize-to-workspace",
        label: getViewerV2Text(locale, "context.viewer.localize-to-workspace"),
        enabled: canLocalize,
      },
    );
  }
  return actions;
}

// Reuse the same popup shell styling as workspace context menus.
export function showViewerContextMenu(options: {
  menuEl: HTMLElement;
  actions: ReadonlyArray<ViewerContextAction>;
  point: { x: number; y: number };
  onAction: (actionId: ViewerContextActionId) => void;
}): void {
  showContextMenu<ViewerContextActionId>(options);
}
