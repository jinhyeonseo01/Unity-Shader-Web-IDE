import { ChevronRight } from "lucide";
import { createLucideIcon, type IconNode } from "./lucide-icon";

export type ContextMenuAction<TActionId extends string = string> = {
  id: TActionId;
  label: string;
  enabled: boolean;
  danger?: boolean;
  // Actions with different groups get a separator between them.
  group?: string;
  // Shown dimmed on the right, e.g. "F2" or "Ctrl+C".
  shortcut?: string;
  // Drawn in the left column; a menu with any icon keeps that column for every row.
  icon?: IconNode;
  // Tooltip, e.g. what a template contains.
  title?: string;
  // Opens a nested menu (▸); the item itself never reaches onAction.
  submenu?: ReadonlyArray<ContextMenuAction<TActionId>>;
};

const PANEL_CLASS = "shader-ide-context-menu";
const ITEM_CLASS = "shader-ide-context-menu-item";
const VIEWPORT_MARGIN = 8;
const SUBMENU_OPEN_DELAY_MS = 180;
// Long enough to move the pointer diagonally from the parent row into the submenu.
const SUBMENU_CLOSE_DELAY_MS = 320;
const TYPEAHEAD_RESET_MS = 600;
// A menu opened within this time after a pointer press was opened by the pointer.
const POINTER_OPEN_WINDOW_MS = 1000;

type MenuSession = {
  abort: AbortController;
  returnFocusEl: HTMLElement | null;
  // Finds the same row again when a re-render replaced returnFocusEl.
  returnFocusSelector: string | null;
  onAction: (actionId: string) => void;
  submenuActions: Map<HTMLElement, ReadonlyArray<ContextMenuAction>>;
  // Open submenu panels, outermost first; each remembers the row that opened it.
  openSubmenus: Array<{ panel: HTMLElement; parentItem: HTMLElement }>;
  openTimer: number;
  closeTimer: number;
  typeahead: string;
  typeaheadAt: number;
};

const sessions = new WeakMap<HTMLElement, MenuSession>();
const FOCUSABLE_SELECTOR = "button, a[href], input, select, textarea, [tabindex]";
let lastPointerDownAt = Number.NEGATIVE_INFINITY;
// The control under the last press: the row a right-click opened the menu from,
// even when the press did not focus it or a re-render replaced it.
let lastPointerTarget: HTMLElement | null = null;

// Installed on import: the press that opens the first menu happens before any menu code runs.
if (typeof document !== "undefined") {
  document.addEventListener("pointerdown", (event) => {
    lastPointerDownAt = performance.now();
    lastPointerTarget = event.target instanceof Element ? event.target.closest<HTMLElement>(FOCUSABLE_SELECTOR) : null;
  }, true);
}

/** Closes the menu. Pass restoreFocus when the menu was dismissed from inside
 *  (Escape, Tab, an action) so focus goes back to where it was opened. */
export function hideContextMenu(menuEl: HTMLElement, options: { restoreFocus?: boolean } = {}): void {
  const session = sessions.get(menuEl);
  sessions.delete(menuEl);
  if (session) {
    session.abort.abort();
    window.clearTimeout(session.openTimer);
    window.clearTimeout(session.closeTimer);
  }
  menuEl.hidden = true;
  menuEl.replaceChildren();
  if (!options.restoreFocus || !session) return;
  const target = session.returnFocusEl?.isConnected
    ? session.returnFocusEl
    : (session.returnFocusSelector ? document.querySelector<HTMLElement>(session.returnFocusSelector) : null);
  target?.focus({ preventScroll: true });
}

function dataAttributeSelector(el: HTMLElement | null): string | null {
  if (!el) return null;
  const dataAttributes = Array.from(el.attributes).filter((attribute) => attribute.name.startsWith("data-"));
  if (dataAttributes.length === 0) return null;
  return el.tagName.toLowerCase()
    + dataAttributes.map((attribute) => `[${attribute.name}="${CSS.escape(attribute.value)}"]`).join("");
}

export function showContextMenu<TActionId extends string>(options: {
  menuEl: HTMLElement;
  actions: ReadonlyArray<ContextMenuAction<TActionId>>;
  point: { x: number; y: number };
  onAction: (actionId: TActionId) => void;
}): void {
  const { menuEl, actions, point, onAction } = options;

  const openedByPointer = performance.now() - lastPointerDownAt < POINTER_OPEN_WINDOW_MS;
  const previous = sessions.get(menuEl);
  const outsideMenu = (el: Element | null): el is HTMLElement =>
    el instanceof HTMLElement && el !== document.body && !menuEl.contains(el);
  const activeEl = document.activeElement;
  const returnFocusEl = openedByPointer && outsideMenu(lastPointerTarget)
    ? lastPointerTarget
    : (outsideMenu(activeEl) ? activeEl : (previous?.returnFocusEl ?? null));
  hideContextMenu(menuEl);

  const session: MenuSession = {
    abort: new AbortController(),
    returnFocusEl,
    returnFocusSelector: returnFocusEl === previous?.returnFocusEl
      ? (previous?.returnFocusSelector ?? null)
      : dataAttributeSelector(returnFocusEl),
    onAction: onAction as (actionId: string) => void,
    submenuActions: new Map(),
    openSubmenus: [],
    openTimer: 0,
    closeTimer: 0,
    typeahead: "",
    typeaheadAt: 0,
  };
  sessions.set(menuEl, session);

  preparePanel(menuEl);
  fillPanel(menuEl, actions, session);
  menuEl.hidden = false;
  placeAtPoint(menuEl, point);
  bindMenuEvents(menuEl, session);

  const firstItem = openedByPointer ? null : enabledItems(menuEl)[0];
  (firstItem ?? menuEl).focus({ preventScroll: true });
}

function preparePanel(panel: HTMLElement): void {
  panel.setAttribute("role", "menu");
  panel.setAttribute("aria-orientation", "vertical");
  panel.tabIndex = -1;
}

function fillPanel(panel: HTMLElement, actions: ReadonlyArray<ContextMenuAction>, session: MenuSession): void {
  const hasIcons = actions.some((action) => action.icon);
  panel.classList.toggle("has-icons", hasIcons);
  let previousGroup: string | undefined;
  actions.forEach((action, index) => {
    if (index > 0 && action.group !== previousGroup) {
      const separator = document.createElement("div");
      separator.className = `${ITEM_CLASS}-separator`;
      separator.setAttribute("role", "separator");
      panel.appendChild(separator);
    }
    previousGroup = action.group;
    panel.appendChild(createItem(action, hasIcons, session));
  });
}

function createItem(action: ContextMenuAction, hasIcons: boolean, session: MenuSession): HTMLButtonElement {
  const item = document.createElement("button");
  item.type = "button";
  item.className = `${ITEM_CLASS}${action.danger ? " is-danger" : ""}`;
  item.setAttribute("role", "menuitem");
  item.tabIndex = -1;
  item.disabled = !action.enabled;
  item.dataset.actionId = action.id;
  if (action.title) item.title = action.title;

  if (hasIcons) {
    const iconSlot = document.createElement("span");
    iconSlot.className = `${ITEM_CLASS}-icon`;
    if (action.icon) iconSlot.appendChild(createLucideIcon(action.icon, `${ITEM_CLASS}-icon-svg`));
    item.appendChild(iconSlot);
  }

  const label = document.createElement("span");
  label.className = `${ITEM_CLASS}-label`;
  label.textContent = action.label;
  item.appendChild(label);

  if (action.submenu) {
    item.setAttribute("aria-haspopup", "menu");
    item.setAttribute("aria-expanded", "false");
    item.appendChild(createLucideIcon(ChevronRight as IconNode, `${ITEM_CLASS}-chevron`));
    session.submenuActions.set(item, action.submenu);
  } else if (action.shortcut) {
    const shortcut = document.createElement("span");
    shortcut.className = `${ITEM_CLASS}-shortcut`;
    shortcut.textContent = action.shortcut;
    item.appendChild(shortcut);
  }
  return item;
}

/** Top-left corner at the pointer; flips to the other side of the point when
 *  the menu would cross the viewport edge, then clamps inside the margin. */
function placeAtPoint(panel: HTMLElement, point: { x: number; y: number }): void {
  panel.style.left = "0px";
  panel.style.top = "0px";
  const { width, height } = panel.getBoundingClientRect();
  let left = Math.round(point.x);
  let top = Math.round(point.y);
  if (left + width > window.innerWidth - VIEWPORT_MARGIN) left -= width;
  if (top + height > window.innerHeight - VIEWPORT_MARGIN) top -= height;
  panel.style.left = `${clamp(left, VIEWPORT_MARGIN, window.innerWidth - VIEWPORT_MARGIN - width)}px`;
  panel.style.top = `${clamp(top, VIEWPORT_MARGIN, window.innerHeight - VIEWPORT_MARGIN - height)}px`;
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(value, max));
}

function panelOf(el: Element | null): HTMLElement | null {
  return el?.closest<HTMLElement>(`[role="menu"]`) ?? null;
}

function itemOf(el: EventTarget | null): HTMLButtonElement | null {
  return el instanceof Element ? el.closest<HTMLButtonElement>(`.${ITEM_CLASS}[role="menuitem"]`) : null;
}

function enabledItems(panel: HTMLElement): HTMLButtonElement[] {
  return Array.from(panel.children).filter(
    (child): child is HTMLButtonElement => child instanceof HTMLButtonElement && child.matches(`[role="menuitem"]`) && !child.disabled,
  );
}

function submenuLevel(session: MenuSession, panel: HTMLElement): number {
  return session.openSubmenus.findIndex((entry) => entry.panel === panel) + 1;
}

function closeSubmenusFrom(session: MenuSession, level: number): void {
  while (session.openSubmenus.length > level) {
    const entry = session.openSubmenus.pop()!;
    entry.parentItem.setAttribute("aria-expanded", "false");
    entry.parentItem.classList.remove("is-expanded");
    entry.panel.remove();
  }
}

function openSubmenu(menuEl: HTMLElement, session: MenuSession, item: HTMLButtonElement, focusFirst: boolean): void {
  const actions = session.submenuActions.get(item);
  const parentPanel = panelOf(item);
  if (!actions || !parentPanel) return;
  window.clearTimeout(session.openTimer);
  window.clearTimeout(session.closeTimer);
  const level = submenuLevel(session, parentPanel);
  const existing = session.openSubmenus[level];
  if (existing?.parentItem === item) {
    if (focusFirst) enabledItems(existing.panel)[0]?.focus({ preventScroll: true });
    return;
  }
  closeSubmenusFrom(session, level);

  const panel = document.createElement("div");
  panel.className = `${PANEL_CLASS} is-submenu`;
  preparePanel(panel);
  fillPanel(panel, actions, session);
  // Inside the root element so outside-click checks treat it as part of the menu;
  // fixed positioning keeps it out of the root's layout.
  menuEl.appendChild(panel);
  session.openSubmenus.push({ panel, parentItem: item });
  item.setAttribute("aria-expanded", "true");
  item.classList.add("is-expanded");

  const itemRect = item.getBoundingClientRect();
  const parentRect = parentPanel.getBoundingClientRect();
  const { width, height } = panel.getBoundingClientRect();
  const paddingTop = parseFloat(getComputedStyle(panel).paddingTop) || 0;
  let left = parentRect.right - 2;
  if (left + width > window.innerWidth - VIEWPORT_MARGIN) left = parentRect.left - width + 2;
  const top = itemRect.top - paddingTop - 1;
  panel.style.left = `${Math.round(clamp(left, VIEWPORT_MARGIN, window.innerWidth - VIEWPORT_MARGIN - width))}px`;
  panel.style.top = `${Math.round(clamp(top, VIEWPORT_MARGIN, window.innerHeight - VIEWPORT_MARGIN - height))}px`;

  if (focusFirst) enabledItems(panel)[0]?.focus({ preventScroll: true });
}

function activateItem(menuEl: HTMLElement, session: MenuSession, item: HTMLButtonElement, byKeyboard: boolean): void {
  if (item.disabled) return;
  if (session.submenuActions.has(item)) {
    openSubmenu(menuEl, session, item, byKeyboard);
    return;
  }
  const actionId = item.dataset.actionId;
  hideContextMenu(menuEl, { restoreFocus: true });
  if (actionId) session.onAction(actionId);
}

function itemLabel(item: HTMLElement): string {
  return item.querySelector(`.${ITEM_CLASS}-label`)?.textContent?.toLocaleLowerCase() ?? "";
}

function bindMenuEvents(menuEl: HTMLElement, session: MenuSession): void {
  const signal = session.abort.signal;

  menuEl.addEventListener("click", (event) => {
    const item = itemOf(event.target);
    if (item) activateItem(menuEl, session, item, false);
  }, { signal });

  // The pointer and the keyboard share one highlight: the focused row.
  menuEl.addEventListener("pointerover", (event) => {
    const panel = panelOf(event.target as Element);
    if (!panel) return;
    const level = submenuLevel(session, panel);
    const item = itemOf(event.target);
    window.clearTimeout(session.openTimer);
    if (level > 0) {
      // Reaching a submenu keeps it (and its parents) open.
      window.clearTimeout(session.closeTimer);
    }
    if (!item || item.disabled) return;
    if (document.activeElement !== item) item.focus({ preventScroll: true });

    const childSubmenu = session.openSubmenus[level];
    if (childSubmenu && childSubmenu.parentItem !== item) {
      window.clearTimeout(session.closeTimer);
      session.closeTimer = window.setTimeout(() => closeSubmenusFrom(session, level), SUBMENU_CLOSE_DELAY_MS);
    } else if (childSubmenu) {
      window.clearTimeout(session.closeTimer);
    }
    if (session.submenuActions.has(item) && childSubmenu?.parentItem !== item) {
      session.openTimer = window.setTimeout(() => openSubmenu(menuEl, session, item, false), SUBMENU_OPEN_DELAY_MS);
    }
  }, { signal });

  // Leaving the menu clears the highlight, except on a row whose submenu is open.
  menuEl.addEventListener("pointerout", (event) => {
    const next = event.relatedTarget;
    if (next instanceof Node && menuEl.contains(next)) return;
    window.clearTimeout(session.openTimer);
    const active = document.activeElement;
    if (active instanceof HTMLElement && active.classList.contains("is-expanded")) return;
    const panel = panelOf(active);
    if (panel && menuEl.contains(panel)) panel.focus({ preventScroll: true });
  }, { signal });

  menuEl.addEventListener("keydown", (event) => {
    if (event.isComposing) return;
    const active = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const panel = panelOf(active) ?? menuEl;
    const level = submenuLevel(session, panel);
    const items = enabledItems(panel);
    const current = active ? items.indexOf(active as HTMLButtonElement) : -1;
    const focusAt = (index: number) => items[index]?.focus({ preventScroll: true });

    switch (event.key) {
      case "ArrowDown":
        focusAt(current < 0 ? 0 : (current + 1) % items.length);
        break;
      case "ArrowUp":
        focusAt(current <= 0 ? items.length - 1 : current - 1);
        break;
      case "Home":
        focusAt(0);
        break;
      case "End":
        focusAt(items.length - 1);
        break;
      case "ArrowRight":
        if (current >= 0 && session.submenuActions.has(items[current])) openSubmenu(menuEl, session, items[current], true);
        break;
      case "ArrowLeft":
      case "Escape":
        if (level > 0) {
          const parentItem = session.openSubmenus[level - 1].parentItem;
          closeSubmenusFrom(session, level - 1);
          parentItem.focus({ preventScroll: true });
        } else if (event.key === "Escape") {
          hideContextMenu(menuEl, { restoreFocus: true });
        }
        break;
      case "Enter":
      case " ":
        if (current >= 0) activateItem(menuEl, session, items[current], true);
        break;
      case "Tab":
        hideContextMenu(menuEl, { restoreFocus: true });
        break;
      default: {
        if (event.key.length !== 1 || event.ctrlKey || event.metaKey || event.altKey) return;
        const now = performance.now();
        const char = event.key.toLocaleLowerCase();
        session.typeahead = now - session.typeaheadAt < TYPEAHEAD_RESET_MS ? session.typeahead + char : char;
        session.typeaheadAt = now;
        // A repeated first letter steps through the rows that start with it.
        const query = session.typeahead.split("").every((c) => c === char) ? char : session.typeahead;
        const start = query.length === 1 ? current + 1 : Math.max(current, 0);
        for (let offset = 0; offset < items.length; offset += 1) {
          const index = (start + offset) % items.length;
          if (itemLabel(items[index]).startsWith(query)) {
            focusAt(index);
            break;
          }
        }
      }
    }
    event.preventDefault();
    event.stopPropagation();
  }, { signal });
}
