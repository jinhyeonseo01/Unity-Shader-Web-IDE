// Work in progress that the user waits for (plan §9 R2): index loads, source
// fetches, worker analyses. Producers call `trackActivity`; the toolbar shows a
// thin indeterminate bar and the label of the newest task while any runs.
// Tasks that finish within SHOW_DELAY_MS never show (no flicker).
//
// `setActivityNotice` shows one persistent message with an action button
// (index unavailable → retry, index outdated → reload).

import type { ViewerV2TextKey } from "../i18n-types";

export type ActivityLabel = { key: ViewerV2TextKey; params?: Record<string, string | number> };
export type ActivityNotice = {
  key: ViewerV2TextKey;
  params?: Record<string, string | number>;
  actionKey: ViewerV2TextKey;
  action: () => void;
  error?: boolean;
};

const SHOW_DELAY_MS = 200;

type Task = { id: number; label: ActivityLabel; visible: boolean };
const tasks: Task[] = [];
let nextId = 1;
let notice: ActivityNotice | null = null;
let render: () => void = () => undefined;

export function trackActivity<T>(label: ActivityLabel, work: Promise<T>): Promise<T> {
  const task: Task = { id: nextId++, label, visible: false };
  tasks.push(task);
  const timer = setTimeout(() => {
    task.visible = true;
    render();
  }, SHOW_DELAY_MS);
  const done = () => {
    clearTimeout(timer);
    const i = tasks.indexOf(task);
    if (i >= 0) tasks.splice(i, 1);
    if (task.visible) render();
  };
  work.then(done, done);
  return work;
}

export function setActivityNotice(next: ActivityNotice | null): void {
  notice = next;
  render();
}

/** Clears `owned` if it is still the notice shown (another may have replaced it). */
export function clearActivityNotice(owned: ActivityNotice): void {
  if (notice !== owned) return;
  notice = null;
  render();
}

/** Binds the toolbar element (`[data-svv2-activity]`); `text` translates labels in the current locale. */
export function mountActivityView(root: HTMLElement, text: (key: ViewerV2TextKey, params?: Record<string, string | number>) => string): void {
  const bar = root.querySelector<HTMLElement>("[data-svv2-activity-bar]");
  const label = root.querySelector<HTMLElement>("[data-svv2-activity-label]");
  const button = root.querySelector<HTMLButtonElement>("[data-svv2-activity-action]");
  if (!bar || !label || !button) return;
  button.addEventListener("click", () => notice?.action());
  render = () => {
    const shown = tasks.filter((task) => task.visible);
    const newest = shown[shown.length - 1];
    bar.hidden = !newest;
    root.classList.toggle("is-error", !!notice?.error);
    if (notice) {
      label.textContent = text(notice.key, notice.params);
      button.textContent = text(notice.actionKey);
      button.hidden = false;
    } else {
      label.textContent = newest ? text(newest.label.key, newest.label.params) : "";
      button.hidden = true;
    }
    root.hidden = !newest && !notice;
  };
  render();
}
