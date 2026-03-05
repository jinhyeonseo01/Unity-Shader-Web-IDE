import { getViewerV2Text, type ViewerV2Locale } from "../i18n";
import { showContextMenu } from "../../shared/ui/context-menu";

export type ViewerContextActionId =
  | "copy-relative-path"
  | "export-file"
  | "localize-to-workspace";

export type ViewerContextAction = {
  id: ViewerContextActionId;
  label: string;
  enabled: boolean;
};

export function getViewerContextActions(locale: ViewerV2Locale, canLocalize: boolean): ViewerContextAction[] {
  return [
    { id: "copy-relative-path", label: getViewerV2Text(locale, "context.viewer.copy-relative-path"), enabled: true },
    { id: "export-file", label: getViewerV2Text(locale, "context.viewer.export-file"), enabled: true },
    {
      id: "localize-to-workspace",
      label: getViewerV2Text(locale, "context.viewer.localize-to-workspace"),
      enabled: canLocalize,
    },
  ];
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
