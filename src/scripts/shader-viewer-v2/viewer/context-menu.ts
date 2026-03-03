export type ViewerContextActionId =
  | "copy-relative-path"
  | "export-file"
  | "localize-to-workspace";

export type ViewerContextAction = {
  id: ViewerContextActionId;
  label: string;
  enabled: boolean;
};

export function getViewerContextActions(canLocalize: boolean): ViewerContextAction[] {
  return [
    { id: "copy-relative-path", label: "Copy Relative Path", enabled: true },
    { id: "export-file", label: "Export File", enabled: true },
    { id: "localize-to-workspace", label: "Localize To Workspace", enabled: canLocalize },
  ];
}

// Reuse the same popup shell styling as workspace context menus.
export function showViewerContextMenu(options: {
  menuEl: HTMLElement;
  actions: ReadonlyArray<ViewerContextAction>;
  point: { x: number; y: number };
  onAction: (actionId: ViewerContextActionId) => void;
}): void {
  const { menuEl, actions, point, onAction } = options;
  menuEl.innerHTML = "";
  for (const action of actions) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "shader-viewer-v2-context-menu-item";
    button.textContent = action.label;
    button.disabled = !action.enabled;
    button.dataset.actionId = action.id;
    button.addEventListener("click", () => {
      onAction(action.id);
    });
    menuEl.appendChild(button);
  }

  menuEl.hidden = false;
  menuEl.style.left = `${Math.max(6, Math.floor(point.x))}px`;
  menuEl.style.top = `${Math.max(6, Math.floor(point.y))}px`;
  const rect = menuEl.getBoundingClientRect();
  const margin = 8;
  let left = rect.left;
  let top = rect.top;
  if (left + rect.width > window.innerWidth - margin) {
    left = Math.max(margin, window.innerWidth - rect.width - margin);
  }
  if (top + rect.height > window.innerHeight - margin) {
    top = Math.max(margin, window.innerHeight - rect.height - margin);
  }
  menuEl.style.left = `${Math.round(left)}px`;
  menuEl.style.top = `${Math.round(top)}px`;
}
