export type ContextMenuAction<TActionId extends string = string> = {
  id: TActionId;
  label: string;
  enabled: boolean;
  danger?: boolean;
  // Actions with different groups get a separator between them.
  group?: string;
  // Shown dimmed on the right, e.g. "F2" or "Ctrl+C".
  shortcut?: string;
};

export function showContextMenu<TActionId extends string>(options: {
  menuEl: HTMLElement;
  actions: ReadonlyArray<ContextMenuAction<TActionId>>;
  point: { x: number; y: number };
  onAction: (actionId: TActionId) => void;
  itemClassName?: string;
}): void {
  const {
    menuEl,
    actions,
    point,
    onAction,
    itemClassName = "shader-ide-context-menu-item",
  } = options;

  menuEl.innerHTML = "";
  let previousGroup: string | undefined;
  actions.forEach((action, index) => {
    if (index > 0 && action.group !== previousGroup) {
      const separator = document.createElement("div");
      separator.className = `${itemClassName}-separator`;
      separator.setAttribute("role", "separator");
      menuEl.appendChild(separator);
    }
    previousGroup = action.group;
    const button = document.createElement("button");
    button.type = "button";
    button.className = `${itemClassName}${action.danger ? " is-danger" : ""}`;
    const label = document.createElement("span");
    label.textContent = action.label;
    button.appendChild(label);
    if (action.shortcut) {
      const shortcut = document.createElement("span");
      shortcut.className = `${itemClassName}-shortcut`;
      shortcut.textContent = action.shortcut;
      button.appendChild(shortcut);
    }
    button.disabled = !action.enabled;
    button.dataset.actionId = action.id;
    button.addEventListener("click", () => {
      menuEl.hidden = true;
      menuEl.innerHTML = "";
      onAction(action.id);
    });
    menuEl.appendChild(button);
  });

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
