// R11 step 2 (2026-12-02): the rendering environment tab. Platform and
// quality preset on top, then sections in URP Asset inspector order. Setting
// names are Unity's inspector labels (English in the editor too); the scene
// assumptions and the frame are this tool's own words, so they are translated.
// Rules: rendering-environment.ts; evidence: docs/reviews/urp-settings-keywords-2026-12-01.md.
import { UNITY_PLATFORM_IDS, unityPlatformSource } from "../../../analysis-core/unit/unity-pass-unit";
import type { HighlightPreprocessUiCallbacks, HighlightTextFn } from "./highlight-preprocess-ui";
import { createHighlightSettingsSwitch } from "./highlight-preprocess-ui-macros";
import { createSelectorRow } from "./highlight-selector-row";
import {
  SECTIONS,
  environmentKeywordSources,
  keywordSourceText,
  valuesOf,
  withValue,
  type Control,
  type Section,
} from "./rendering-environment-controls";
import {
  RENDERING_QUALITY_PRESETS,
  detectRenderingQualityPresetId,
} from "./rendering-environment-state";
import type { RuntimeState } from "./runtime-state";

const sectionOpen = new Map<string, boolean>([["rendering", true]]);

function createSwitchRow(state: RuntimeState, text: HighlightTextFn, label: string, on: boolean, onToggle: () => void): HTMLElement {
  const rowEl = document.createElement("div");
  rowEl.className = "shader-ide-highlight-settings-macro-row";
  rowEl.classList.toggle("is-on", on);
  const copyEl = document.createElement("div");
  copyEl.className = "shader-ide-highlight-settings-copy";
  const titleEl = document.createElement("p");
  titleEl.className = "shader-ide-highlight-settings-row-title";
  titleEl.textContent = label;
  copyEl.appendChild(titleEl);
  const toggleEl = createHighlightSettingsSwitch(state, text, on, state.highlightAnalysisBusy, label, onToggle);
  rowEl.addEventListener("click", (event) => {
    if (event.target instanceof Element && event.target.closest("button")) return;
    toggleEl.click();
  });
  rowEl.append(copyEl, toggleEl);
  return rowEl;
}

function createControlRow(state: RuntimeState, text: HighlightTextFn, callbacks: HighlightPreprocessUiCallbacks, control: Control): HTMLElement {
  const env = state.renderingEnvironment;
  const label = control.labelKey ? text(state, control.label as never) : control.label;
  const current = valuesOf(env, control.group)[control.key];
  const commit = (value: string | number | boolean) => callbacks.onChangeRenderingEnvironment(withValue(env, control.group, control.key, value));
  if (!control.options) return createSwitchRow(state, text, label, Boolean(current), () => commit(!current));
  const selected = String(current);
  const selectedLabel = control.options.find(([value]) => value === selected)?.[1] ?? selected;
  return createSelectorRow({
    key: `env:${control.group}:${control.key}`,
    title: label,
    chip: selectedLabel,
    on: selected !== "none" && selected !== "disabled",
    options: control.options.map(([value, optionLabel]) => ({ value, label: optionLabel, muted: value === "none" })),
    selected,
    busy: state.highlightAnalysisBusy,
    ariaLabel: `${label}: ${selectedLabel}`,
    onSelect: (value) => commit(typeof current === "number" ? Number(value) : value),
  });
}

function createSection(state: RuntimeState, text: HighlightTextFn, section: Section): { sectionEl: HTMLElement; bodyEl: HTMLElement } {
  const sectionEl = document.createElement("details");
  sectionEl.className = "shader-ide-highlight-settings-macro-group";
  sectionEl.open = sectionOpen.get(section.id) ?? false;
  sectionEl.addEventListener("toggle", () => sectionOpen.set(section.id, sectionEl.open));
  const summaryEl = document.createElement("summary");
  summaryEl.className = "shader-ide-highlight-settings-macro-group-head";
  const titleEl = document.createElement("span");
  titleEl.className = "shader-ide-highlight-settings-macro-group-title";
  titleEl.textContent = section.titleKey ? text(state, section.title as never) : section.title;
  summaryEl.appendChild(titleEl);
  const bodyEl = document.createElement("div");
  bodyEl.className = "shader-ide-highlight-settings-macro-group-body";
  sectionEl.append(summaryEl, bodyEl);
  return { sectionEl, bodyEl };
}

function createKeywordSummary(state: RuntimeState, text: HighlightTextFn, callbacks: HighlightPreprocessUiCallbacks): HTMLElement {
  const env = state.renderingEnvironment;
  const wrapEl = document.createElement("div");
  wrapEl.className = "shader-ide-rendering-environment-summary";
  const sources = environmentKeywordSources(env);
  const keywords = [...sources.keys()].sort();
  const titleEl = document.createElement("p");
  titleEl.className = "shader-ide-highlight-settings-row-title";
  titleEl.textContent = text(state, "layout.highlightSettings.environment.keywords");
  const listEl = document.createElement("p");
  listEl.className = "shader-ide-rendering-environment-keywords";
  if (keywords.length === 0) listEl.textContent = text(state, "layout.highlightSettings.environment.keywords.none");
  keywords.forEach((keyword, index) => {
    // Each keyword names what turned it on in its tooltip.
    const keywordEl = document.createElement("span");
    keywordEl.textContent = keyword;
    const from = keywordSourceText(state, text, sources.get(keyword));
    if (from) keywordEl.title = text(state, "layout.highlightSettings.environment.source", { list: from });
    listEl.append(...(index > 0 ? [" "] : []), keywordEl);
  });
  wrapEl.append(titleEl, listEl);

  const overrides = Object.entries(env.overrides);
  if (overrides.length > 0) {
    const overrideEl = document.createElement("p");
    overrideEl.className = "shader-ide-highlight-settings-row-description";
    overrideEl.textContent = text(state, "layout.highlightSettings.environment.overrides", {
      list: overrides.map(([name, on]) => `${on ? "+" : "−"}${name}`).join(" "),
    });
    const clearEl = document.createElement("button");
    clearEl.type = "button";
    clearEl.className = "shader-ide-btn shader-ide-btn--subtle";
    clearEl.disabled = state.highlightAnalysisBusy;
    clearEl.textContent = text(state, "layout.highlightSettings.environment.overrides.clear");
    // Clearing goes through the keyword set: the environment's own keywords come back.
    clearEl.addEventListener("click", () => void callbacks.onChangeRenderingEnvironment({ ...env, overrides: {} }));
    wrapEl.append(overrideEl, clearEl);
  }
  return wrapEl;
}

export function renderRenderingEnvironmentControls(
  state: RuntimeState,
  text: HighlightTextFn,
  callbacks: HighlightPreprocessUiCallbacks,
): void {
  const hostEl = state.layout.highlightSettingsEnvironmentEl;
  const env = state.renderingEnvironment;
  hostEl.replaceChildren();

  const topEl = document.createElement("div");
  topEl.className = "shader-ide-highlight-settings-macro-list";
  const inferred = (id: string) => unityPlatformSource(id) === "inferred";
  const platformLabel = (id: string) => (inferred(id) ? text(state, "layout.highlightSettings.environment.platform.inferred", { id }) : id);
  const platformTitle = text(state, "layout.highlightSettings.environment.platform");
  topEl.appendChild(createSelectorRow({
    key: "env:platform",
    title: platformTitle,
    chip: env.platform,
    on: true,
    options: UNITY_PLATFORM_IDS.map((id) => ({ value: id, label: platformLabel(id) })),
    selected: env.platform,
    busy: state.highlightAnalysisBusy,
    ariaLabel: `${platformTitle}: ${platformLabel(env.platform)}`,
    onSelect: (platform) => callbacks.onChangeRenderingEnvironment({ ...env, platform }),
  }));
  const presetId = detectRenderingQualityPresetId(env.settings);
  // URP asset and rendering path names stay in English (Unity's own names).
  const presetChips: Record<string, string> = {
    pc: "PC Forward+",
    "pc-forward": "PC Forward",
    "pc-deferred": "PC Deferred",
    "pc-deferred-plus": "PC Deferred+",
    mobile: "Mobile Forward",
  };
  const presetLabel = (id: string) =>
    id === "pc" ? "PC Forward+ (PC_RPAsset)"
      : id === "mobile" ? "Mobile Forward (Mobile_RPAsset)"
        : presetChips[id] ?? text(state, id === "off" ? "layout.highlightSettings.environment.quality.off" : "layout.highlightSettings.environment.quality.custom");
  const qualityTitle = text(state, "layout.highlightSettings.environment.quality");
  topEl.appendChild(createSelectorRow({
    key: "env:quality",
    title: qualityTitle,
    chip: presetChips[presetId] ?? presetLabel(presetId),
    on: true,
    options: [...Object.keys(RENDERING_QUALITY_PRESETS), ...(presetId === "custom" ? ["custom"] : [])].map((id) => ({ value: id, label: presetLabel(id) })),
    selected: presetId,
    busy: state.highlightAnalysisBusy,
    ariaLabel: `${qualityTitle}: ${presetLabel(presetId)}`,
    onSelect: (id) => {
      const preset = RENDERING_QUALITY_PRESETS[id as keyof typeof RENDERING_QUALITY_PRESETS];
      if (preset) void callbacks.onChangeRenderingEnvironment({ ...env, settings: { ...preset } });
    },
  }));
  hostEl.appendChild(topEl);

  for (const section of SECTIONS) {
    const { sectionEl, bodyEl } = createSection(state, text, section);
    const listEl = document.createElement("div");
    listEl.className = "shader-ide-highlight-settings-macro-list";
    for (const control of section.controls) {
      if (control.visible && !control.visible(env)) continue;
      listEl.appendChild(createControlRow(state, text, callbacks, control));
    }
    bodyEl.appendChild(listEl);
    hostEl.appendChild(sectionEl);
  }
  hostEl.appendChild(createKeywordSummary(state, text, callbacks));
}
