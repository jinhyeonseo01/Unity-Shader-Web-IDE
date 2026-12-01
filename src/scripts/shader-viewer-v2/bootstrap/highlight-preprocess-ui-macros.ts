import {
  HIGHLIGHT_BUILTIN_MACRO_GROUPS,
  HIGHLIGHT_MACRO_PRESETS,
  HIGHLIGHT_MACRO_SECTION_ORDER,
  normalizeMacroTokenList,
  type HighlightMacroPresetId,
} from "../highlight-macro-controls";
import { syncHighlightMacroPresetId } from "./highlight-macro-state";
import type { KeywordContextGroup } from "./index-v5-bridge";
import type { RuntimeState } from "./runtime-state";
import type {
  HighlightPreprocessUiCallbacks,
  HighlightTextFn,
} from "./highlight-preprocess-ui";

const HIGHLIGHT_PRESET_LABEL_KEY_BY_ID: Record<HighlightMacroPresetId, Parameters<HighlightTextFn>[1]> = {
  "baseline-none": "layout.highlightSettings.presets.baseline-none.label",
  "lit-default": "layout.highlightSettings.presets.lit-default.label",
  "complexlit-default": "layout.highlightSettings.presets.complexlit-default.label",
  "terrain-lit-default": "layout.highlightSettings.presets.terrain-lit-default.label",
  "lit-lightmapped": "layout.highlightSettings.presets.lit-lightmapped.label",
  "lit-forwardplus": "layout.highlightSettings.presets.lit-forwardplus.label",
  "lit-deferred-decals": "layout.highlightSettings.presets.lit-deferred-decals.label",
  "lit-reflection-probes": "layout.highlightSettings.presets.lit-reflection-probes.label",
  "lit-dots-instanced": "layout.highlightSettings.presets.lit-dots-instanced.label",
  "lit-motion-vectors": "layout.highlightSettings.presets.lit-motion-vectors.label",
  "lit-probe-volumes-l1": "layout.highlightSettings.presets.lit-probe-volumes-l1.label",
  "lit-probe-volumes-l2": "layout.highlightSettings.presets.lit-probe-volumes-l2.label",
  custom: "layout.highlightSettings.presets.custom.label",
};

const HIGHLIGHT_SECTION_TITLE_KEY_BY_ID: Record<
  typeof HIGHLIGHT_MACRO_SECTION_ORDER[number],
  Parameters<HighlightTextFn>[1]
> = {
  "current-context": "layout.highlightSettings.sections.currentContext.title",
  "urp-lighting": "layout.highlightSettings.sections.urpLighting.title",
  "gi-probe": "layout.highlightSettings.sections.giProbe.title",
  "renderer-features": "layout.highlightSettings.sections.rendererFeatures.title",
  "material-surface": "layout.highlightSettings.sections.materialSurface.title",
  "engine-platform": "layout.highlightSettings.sections.enginePlatform.title",
  "unity-settings": "layout.highlightSettings.sections.unitySettings.title",
  "post-processing": "layout.highlightSettings.sections.postProcessing.title",
  "pipeline-utility": "layout.highlightSettings.sections.pipelineUtility.title",
  "saved-custom": "layout.highlightSettings.sections.savedCustom.title",
};

const HIGHLIGHT_SECTION_DESCRIPTION_KEY_BY_ID: Record<
  typeof HIGHLIGHT_MACRO_SECTION_ORDER[number],
  Parameters<HighlightTextFn>[1]
> = {
  "current-context": "layout.highlightSettings.sections.currentContext.description",
  "urp-lighting": "layout.highlightSettings.sections.urpLighting.description",
  "gi-probe": "layout.highlightSettings.sections.giProbe.description",
  "renderer-features": "layout.highlightSettings.sections.rendererFeatures.description",
  "material-surface": "layout.highlightSettings.sections.materialSurface.description",
  "engine-platform": "layout.highlightSettings.sections.enginePlatform.description",
  "unity-settings": "layout.highlightSettings.sections.unitySettings.description",
  "post-processing": "layout.highlightSettings.sections.postProcessing.description",
  "pipeline-utility": "layout.highlightSettings.sections.pipelineUtility.description",
  "saved-custom": "layout.highlightSettings.sections.savedCustom.description",
};

const HIGHLIGHT_SECTION_EMPTY_KEY_BY_ID: Record<
  "current-context" | "saved-custom",
  Parameters<HighlightTextFn>[1]
> = {
  "current-context": "layout.highlightSettings.sections.currentContext.empty",
  "saved-custom": "layout.highlightSettings.sections.savedCustom.empty",
};

const HIGHLIGHT_MACRO_ROW_DESCRIPTION_KEY_BY_SECTION_ID: Record<
  typeof HIGHLIGHT_MACRO_SECTION_ORDER[number],
  Parameters<HighlightTextFn>[1]
> = {
  "current-context": "layout.highlightSettings.macroDescription.currentContext",
  "urp-lighting": "layout.highlightSettings.macroDescription.urpLighting",
  "gi-probe": "layout.highlightSettings.macroDescription.giProbe",
  "renderer-features": "layout.highlightSettings.macroDescription.rendererFeatures",
  "material-surface": "layout.highlightSettings.macroDescription.materialSurface",
  "engine-platform": "layout.highlightSettings.macroDescription.enginePlatform",
  "unity-settings": "layout.highlightSettings.macroDescription.unitySettings",
  "post-processing": "layout.highlightSettings.macroDescription.postProcessing",
  "pipeline-utility": "layout.highlightSettings.macroDescription.pipelineUtility",
  "saved-custom": "layout.highlightSettings.macroDescription.savedCustom",
};

function createHighlightSettingsSwitch(
  state: RuntimeState,
  text: HighlightTextFn,
  enabled: boolean,
  disabled: boolean,
  ariaLabel: string,
  onClick: () => void | Promise<void>,
): HTMLButtonElement {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "shader-viewer-v2-switch";
  button.disabled = disabled;
  button.setAttribute("aria-label", ariaLabel);
  button.setAttribute("aria-pressed", enabled ? "true" : "false");
  button.classList.toggle("is-enabled", enabled);

  const track = document.createElement("span");
  track.className = "shader-viewer-v2-switch-track";
  const thumb = document.createElement("span");
  thumb.className = "shader-viewer-v2-switch-thumb";
  track.appendChild(thumb);

  const label = document.createElement("span");
  label.className = "shader-viewer-v2-switch-label";
  label.textContent = text(state, enabled ? "layout.highlightSettings.state.on" : "layout.highlightSettings.state.off");

  button.appendChild(track);
  button.appendChild(label);
  button.addEventListener("click", (event) => {
    event.stopPropagation();
    void onClick();
  });
  return button;
}

type HighlightSectionId = typeof HIGHLIGHT_MACRO_SECTION_ORDER[number];

// Sections fold (R6 step 2, 2026-12-01): "current context" starts open, the
// others closed. What the user opens or closes lasts for the page; a search
// opens every section with a match.
const sectionOpenOverride = new Map<HighlightSectionId, boolean>();

function createMacroSection(
  state: RuntimeState,
  text: HighlightTextFn,
  sectionId: HighlightSectionId,
  count: number,
  forceOpen: boolean,
): { sectionEl: HTMLDetailsElement; bodyEl: HTMLElement } {
  const sectionEl = document.createElement("details");
  sectionEl.className = "shader-viewer-v2-highlight-settings-macro-group";
  sectionEl.dataset.sectionId = sectionId;
  sectionEl.open = forceOpen || (sectionOpenOverride.get(sectionId) ?? sectionId === "current-context");
  sectionEl.addEventListener("toggle", () => {
    if (!forceOpen) sectionOpenOverride.set(sectionId, sectionEl.open);
  });

  const summaryEl = document.createElement("summary");
  summaryEl.className = "shader-viewer-v2-highlight-settings-macro-group-head";
  const titleEl = document.createElement("span");
  titleEl.className = "shader-viewer-v2-highlight-settings-macro-group-title";
  titleEl.textContent = text(state, HIGHLIGHT_SECTION_TITLE_KEY_BY_ID[sectionId]);
  const countEl = document.createElement("span");
  countEl.className = "shader-viewer-v2-highlight-settings-macro-group-count";
  countEl.textContent = String(count);
  summaryEl.appendChild(titleEl);
  summaryEl.appendChild(countEl);
  sectionEl.appendChild(summaryEl);

  const bodyEl = document.createElement("div");
  bodyEl.className = "shader-viewer-v2-highlight-settings-macro-group-body";
  const descriptionEl = document.createElement("p");
  descriptionEl.className = "shader-viewer-v2-highlight-settings-macro-group-description";
  descriptionEl.textContent = text(state, HIGHLIGHT_SECTION_DESCRIPTION_KEY_BY_ID[sectionId]);
  bodyEl.appendChild(descriptionEl);
  sectionEl.appendChild(bodyEl);
  return { sectionEl, bodyEl };
}

// One row per keyword declaration of the current passes: a switch for
// `_ X` (or a single keyword), a choice for two or more keywords. The form
// itself allows one option per group.
function createKeywordGroupRow(
  state: RuntimeState,
  text: HighlightTextFn,
  callbacks: HighlightPreprocessUiCallbacks,
  group: KeywordContextGroup,
): HTMLElement {
  const keywords = group.options.filter((option) => option !== "_");
  const location = text(state, "layout.highlightSettings.group.declaredAt", {
    location: `${group.fileId.split("/").pop() ?? group.fileId}:${group.line}`,
  });
  const selected = keywords.find((keyword) => state.highlightEnabledMacros.has(keyword)) ?? "";
  if (keywords.length > 1) return createKeywordChoiceRow(state, text, callbacks, group, keywords, selected, location);

  const keyword = keywords[0];
  const rowEl = document.createElement("div");
  rowEl.className = "shader-viewer-v2-highlight-settings-macro-row";
  rowEl.classList.toggle("is-on", Boolean(selected));
  const copyEl = document.createElement("div");
  copyEl.className = "shader-viewer-v2-highlight-settings-copy";
  const titleEl = document.createElement("p");
  titleEl.className = "shader-viewer-v2-highlight-settings-row-title";
  titleEl.textContent = keyword;
  copyEl.appendChild(titleEl);
  const toggleEl = createHighlightSettingsSwitch(
    state,
    text,
    Boolean(selected),
    state.highlightAnalysisBusy,
    text(state, "layout.highlightSettings.macros.toggle.aria", { macro: keyword }),
    () => callbacks.onSelectKeywordGroupOption(group.options, selected ? "_" : keyword),
  );
  rowEl.title = `${keyword}\n${group.directive}\n${location}`;
  rowEl.addEventListener("click", (event) => {
    if (event.target instanceof Element && event.target.closest("button")) return;
    toggleEl.click();
  });
  rowEl.appendChild(copyEl);
  rowEl.appendChild(toggleEl);
  return rowEl;
}

// Choice rows (2026-12-01): a group of two or more keywords is one row like the
// switch rows (name on the left, control on the right). The row shows the chosen
// keyword, or every option dimmed while the group is off; the control is a
// selector chip. Clicking the row opens the options under it as a radio list.
// Which row is open survives re-renders (the analysis re-renders the panel).
let openChoiceKey: string | null = null;
let focusChoiceKey: string | null = null;

function createKeywordChoiceRow(
  state: RuntimeState,
  text: HighlightTextFn,
  callbacks: HighlightPreprocessUiCallbacks,
  group: KeywordContextGroup,
  keywords: readonly string[],
  selected: string,
  location: string,
): HTMLElement {
  const key = `${group.fileId}:${group.line}:${group.options.join(" ")}`;
  const isOpen = openChoiceKey === key;
  const busy = state.highlightAnalysisBusy;
  // "_" is Unity's "no keyword"; a group without it still lets the analysis
  // run with none of its keywords.
  const offLabel = text(state, group.options.includes("_") ? "layout.highlightSettings.group.off" : "layout.highlightSettings.group.none");
  const panelId = `svv2-choice-${group.line}-${keywords.join("-").replace(/[^A-Za-z0-9_-]/g, "")}`;

  const wrapEl = document.createElement("div");
  wrapEl.className = "shader-viewer-v2-highlight-settings-macro-choice";
  wrapEl.classList.toggle("is-open", isOpen);

  const headEl = document.createElement("button");
  headEl.type = "button";
  headEl.className = "shader-viewer-v2-highlight-settings-macro-row shader-viewer-v2-highlight-settings-macro-row--choice";
  headEl.classList.toggle("is-on", Boolean(selected));
  headEl.disabled = busy;
  headEl.title = `${keywords.join("\n")}\n${group.directive}\n${location}`;
  headEl.setAttribute("aria-expanded", isOpen ? "true" : "false");
  headEl.setAttribute("aria-controls", panelId);
  headEl.setAttribute("aria-label", `${text(state, "layout.highlightSettings.group.select.aria", { directive: group.directive })}: ${selected || offLabel}`);

  const titleEl = document.createElement("span");
  titleEl.className = "shader-viewer-v2-highlight-settings-row-title";
  if (selected) {
    titleEl.textContent = selected;
  } else {
    titleEl.classList.add("is-placeholder");
    titleEl.textContent = keywords.join(" · ");
  }

  const chipEl = document.createElement("span");
  chipEl.className = "shader-viewer-v2-choice-chip";
  chipEl.setAttribute("aria-hidden", "true");
  const chipValueEl = document.createElement("span");
  chipValueEl.className = "shader-viewer-v2-choice-chip-value";
  chipValueEl.textContent = selected ? `${keywords.indexOf(selected) + 1}/${keywords.length}` : offLabel;
  const chevronEl = document.createElement("span");
  chevronEl.className = "shader-viewer-v2-choice-chip-chevron";
  chipEl.appendChild(chipValueEl);
  chipEl.appendChild(chevronEl);

  headEl.appendChild(titleEl);
  headEl.appendChild(chipEl);
  headEl.addEventListener("click", () => {
    openChoiceKey = isOpen ? null : key;
    focusChoiceKey = key;
    // Re-render this row only: the panel opens without re-running the analysis.
    wrapEl.replaceWith(createKeywordChoiceRow(state, text, callbacks, group, keywords, selected, location));
  });
  wrapEl.appendChild(headEl);

  if (isOpen) {
    const panelEl = document.createElement("div");
    panelEl.className = "shader-viewer-v2-choice-panel";
    panelEl.id = panelId;
    panelEl.setAttribute("role", "radiogroup");
    panelEl.setAttribute("aria-label", text(state, "layout.highlightSettings.group.select.aria", { directive: group.directive }));
    const values = ["_", ...keywords];
    const optionEls: HTMLButtonElement[] = [];
    for (const value of values) {
      const checked = value === (selected || "_");
      const optionEl = document.createElement("button");
      optionEl.type = "button";
      optionEl.className = "shader-viewer-v2-choice-option";
      optionEl.classList.toggle("is-checked", checked);
      optionEl.classList.toggle("is-off", value === "_");
      optionEl.disabled = busy;
      optionEl.setAttribute("role", "radio");
      optionEl.setAttribute("aria-checked", checked ? "true" : "false");
      optionEl.tabIndex = checked ? 0 : -1;
      const nameEl = document.createElement("span");
      nameEl.className = "shader-viewer-v2-choice-option-name";
      nameEl.textContent = value === "_" ? offLabel : value;
      const radioEl = document.createElement("span");
      radioEl.className = "shader-viewer-v2-choice-radio";
      radioEl.setAttribute("aria-hidden", "true");
      optionEl.appendChild(nameEl);
      optionEl.appendChild(radioEl);
      optionEl.addEventListener("click", () => {
        openChoiceKey = null;
        focusChoiceKey = key;
        if (checked) {
          wrapEl.replaceWith(createKeywordChoiceRow(state, text, callbacks, group, keywords, selected, location));
          return;
        }
        void callbacks.onSelectKeywordGroupOption(group.options, value);
      });
      optionEls.push(optionEl);
      panelEl.appendChild(optionEl);
    }
    // Arrow keys move between options (choosing re-runs the analysis, so it
    // waits for Enter / Space); Escape closes the list.
    panelEl.addEventListener("keydown", (event) => {
      const index = optionEls.indexOf(document.activeElement as HTMLButtonElement);
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        const next = optionEls[(index + (event.key === "ArrowDown" ? 1 : optionEls.length - 1)) % optionEls.length];
        for (const el of optionEls) el.tabIndex = el === next ? 0 : -1;
        next.focus();
      } else if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        headEl.click();
      }
    });
    const metaEl = document.createElement("p");
    metaEl.className = "shader-viewer-v2-choice-meta";
    metaEl.textContent = `${group.directive} · ${location}`;
    panelEl.appendChild(metaEl);
    wrapEl.appendChild(panelEl);
  }

  // Keep the keyboard focus on this row across re-renders. While the analysis
  // runs the row is disabled and other renders replace it, so the key stays
  // until a render that is still on the page takes the focus.
  if (focusChoiceKey === key && !busy) {
    requestAnimationFrame(() => {
      if (focusChoiceKey !== key || !wrapEl.isConnected) return;
      focusChoiceKey = null;
      const target = wrapEl.querySelector<HTMLButtonElement>(".shader-viewer-v2-choice-option.is-checked") ?? headEl;
      target.focus({ preventScroll: true });
    });
  }
  return wrapEl;
}

function getHighlightPresetLabel(
  state: RuntimeState,
  text: HighlightTextFn,
  presetId: HighlightMacroPresetId,
): string {
  return text(state, HIGHLIGHT_PRESET_LABEL_KEY_BY_ID[presetId]);
}

function renderSavedCustomHighlightMacroSection(
  state: RuntimeState,
  text: HighlightTextFn,
  callbacks: HighlightPreprocessUiCallbacks,
  container: HTMLElement,
): void {
  const savedCustomDraft = container.dataset.savedCustomDraft || "";
  const contextMacroSet = new Set(state.highlightContextMacros);
  const savedCustomMacros = normalizeMacroTokenList(
    [...state.highlightSavedCustomMacros].filter((name) => !contextMacroSet.has(name)),
  );

  container.replaceChildren();

  const { sectionEl: outerEl, bodyEl: sectionEl } = createMacroSection(state, text, "saved-custom", savedCustomMacros.length, false);

  const controlsEl = document.createElement("div");
  controlsEl.className = "shader-viewer-v2-highlight-settings-controls";
  const inputRowEl = document.createElement("div");
  inputRowEl.className = "shader-viewer-v2-highlight-settings-action-row shader-viewer-v2-highlight-settings-action-row--macro-input";

  const inputEl = document.createElement("input");
  inputEl.type = "text";
  inputEl.className = "shader-viewer-v2-search-input shader-viewer-v2-highlight-settings-text-input";
  inputEl.placeholder = text(state, "layout.highlightSettings.sections.savedCustom.addPlaceholder");
  inputEl.setAttribute("aria-label", text(state, "layout.highlightSettings.sections.savedCustom.addInputAria"));
  inputEl.autocomplete = "off";
  inputEl.spellcheck = false;
  inputEl.value = savedCustomDraft;
  inputEl.disabled = state.highlightAnalysisBusy;
  inputEl.addEventListener("input", () => {
    container.dataset.savedCustomDraft = inputEl.value;
  });
  const submitDraft = () => {
    const nextDraft = inputEl.value.trim();
    if (!nextDraft || state.highlightAnalysisBusy) return;
    container.dataset.savedCustomDraft = "";
    inputEl.value = "";
    void callbacks.onAddCustomHighlightMacro(nextDraft);
  };
  inputEl.addEventListener("keydown", (event) => {
    if (event.key !== "Enter") return;
    event.preventDefault();
    event.stopPropagation();
    submitDraft();
  });

  const addEl = document.createElement("button");
  addEl.type = "button";
  addEl.className = "shader-viewer-v2-btn shader-viewer-v2-btn--subtle";
  addEl.textContent = text(state, "layout.highlightSettings.sections.savedCustom.addButton");
  addEl.disabled = state.highlightAnalysisBusy;
  addEl.addEventListener("click", (event) => {
    event.stopPropagation();
    submitDraft();
  });

  inputRowEl.appendChild(inputEl);
  inputRowEl.appendChild(addEl);
  controlsEl.appendChild(inputRowEl);
  sectionEl.appendChild(controlsEl);

  if (savedCustomMacros.length === 0) {
    const emptyEl = document.createElement("p");
    emptyEl.className = "shader-viewer-v2-highlight-settings-empty";
    emptyEl.textContent = text(state, HIGHLIGHT_SECTION_EMPTY_KEY_BY_ID["saved-custom"]);
    sectionEl.appendChild(emptyEl);
    container.appendChild(outerEl);
    return;
  }

  const listEl = document.createElement("div");
  listEl.className = "shader-viewer-v2-highlight-settings-macro-list";
  const rowDescription = text(state, HIGHLIGHT_MACRO_ROW_DESCRIPTION_KEY_BY_SECTION_ID["saved-custom"]);
  for (const macroName of savedCustomMacros) {
    const rowEl = document.createElement("div");
    rowEl.className = "shader-viewer-v2-highlight-settings-macro-row";

    const copyEl = document.createElement("div");
    copyEl.className = "shader-viewer-v2-highlight-settings-copy";
    const rowTitleEl = document.createElement("p");
    rowTitleEl.className = "shader-viewer-v2-highlight-settings-row-title";
    rowTitleEl.textContent = macroName;
    const rowDescriptionEl = document.createElement("p");
    rowDescriptionEl.className = "shader-viewer-v2-highlight-settings-row-description";
    rowDescriptionEl.textContent = rowDescription;
    copyEl.appendChild(rowTitleEl);
    copyEl.appendChild(rowDescriptionEl);

    const enabled = state.highlightEnabledMacros.has(macroName);
    const toggleEl = createHighlightSettingsSwitch(
      state,
      text,
      enabled,
      state.highlightAnalysisBusy,
      text(state, "layout.highlightSettings.macros.toggle.aria", { macro: macroName }),
      () => callbacks.onToggleHighlightMacro(macroName),
    );

    const actionsEl = document.createElement("div");
    actionsEl.className = "shader-viewer-v2-highlight-settings-macro-row-actions";
    const removeEl = document.createElement("button");
    removeEl.type = "button";
    removeEl.className = "shader-viewer-v2-btn shader-viewer-v2-btn--subtle";
    removeEl.textContent = text(state, "layout.highlightSettings.sections.savedCustom.remove");
    removeEl.disabled = state.highlightAnalysisBusy;
    removeEl.addEventListener("click", (event) => {
      event.stopPropagation();
      void callbacks.onRemoveCustomHighlightMacro(macroName);
    });
    actionsEl.appendChild(toggleEl);
    actionsEl.appendChild(removeEl);

    rowEl.appendChild(copyEl);
    rowEl.appendChild(actionsEl);
    listEl.appendChild(rowEl);
  }
  sectionEl.appendChild(listEl);
  container.appendChild(outerEl);
}

export function renderHighlightMacroControls(
  state: RuntimeState,
  text: HighlightTextFn,
  callbacks: HighlightPreprocessUiCallbacks,
): void {
  syncHighlightMacroPresetId(state);

  const presetSelectEl = state.layout.highlightSettingsPresetSelectEl;
  const nextPresetOptions = [
    { presetId: "baseline-none" as HighlightMacroPresetId, label: getHighlightPresetLabel(state, text, "baseline-none") },
    { presetId: "custom" as HighlightMacroPresetId, label: getHighlightPresetLabel(state, text, "custom") },
    { presetId: "lit-default" as HighlightMacroPresetId, label: getHighlightPresetLabel(state, text, "lit-default") },
    ...HIGHLIGHT_MACRO_PRESETS
      .filter((preset) => preset.presetId !== "baseline-none" && preset.presetId !== "lit-default")
      .map((preset) => ({ presetId: preset.presetId as HighlightMacroPresetId, label: getHighlightPresetLabel(state, text, preset.presetId) })),
  ];
  const currentOptionsKey = nextPresetOptions.map((option) => `${option.presetId}:${option.label}`).join("|");
  if ((presetSelectEl.dataset.renderKey || "") !== currentOptionsKey) {
    presetSelectEl.replaceChildren();
    for (const option of nextPresetOptions) {
      const optionEl = document.createElement("option");
      optionEl.value = option.presetId;
      optionEl.textContent = option.label;
      presetSelectEl.appendChild(optionEl);
    }
    presetSelectEl.dataset.renderKey = currentOptionsKey;
  }
  presetSelectEl.value = nextPresetOptions.some((option) => option.presetId === state.highlightMacroPresetId)
    ? state.highlightMacroPresetId
    : "custom";
  presetSelectEl.disabled = state.highlightAnalysisBusy;

  renderSavedCustomHighlightMacroSection(
    state,
    text,
    callbacks,
    state.layout.highlightSettingsMacroSavedCustomEl,
  );

  const sectionsEl = state.layout.highlightSettingsMacroSectionsEl;
  const normalizedFilter = state.highlightMacroSearchQuery.trim().toLowerCase();
  const hasActiveFilter = normalizedFilter.length > 0;
  sectionsEl.replaceChildren();
  let renderedSectionCount = 0;

  for (const sectionId of HIGHLIGHT_MACRO_SECTION_ORDER) {
    if (sectionId === "saved-custom") {
      continue;
    }
    const matches = (name: string) => !hasActiveFilter || name.toLowerCase().includes(normalizedFilter);

    if (sectionId === "current-context") {
      const groups = state.highlightContextGroups.filter((group) => group.options.some((option) => option !== "_" && matches(option)));
      if (hasActiveFilter && groups.length === 0) continue;
      const { sectionEl, bodyEl } = createMacroSection(state, text, sectionId, groups.length, hasActiveFilter);
      if (state.highlightContextSourceFileIds.length > 0) {
        const sourceSummaryEl = document.createElement("p");
        sourceSummaryEl.className = "shader-viewer-v2-highlight-settings-macro-group-meta";
        sourceSummaryEl.textContent = text(state, "layout.highlightSettings.sections.currentContext.sources", {
          count: state.highlightContextSourceFileIds.length,
          files: state.highlightContextSourceFileIds.join(", "),
        });
        bodyEl.appendChild(sourceSummaryEl);
      }
      if (groups.length === 0) {
        const emptyEl = document.createElement("p");
        emptyEl.className = "shader-viewer-v2-highlight-settings-empty";
        emptyEl.textContent = text(state, HIGHLIGHT_SECTION_EMPTY_KEY_BY_ID[sectionId]);
        bodyEl.appendChild(emptyEl);
      } else {
        const listEl = document.createElement("div");
        listEl.className = "shader-viewer-v2-highlight-settings-macro-list";
        for (const group of groups) listEl.appendChild(createKeywordGroupRow(state, text, callbacks, group));
        bodyEl.appendChild(listEl);
      }
      sectionsEl.appendChild(sectionEl);
      renderedSectionCount += 1;
      continue;
    }

    const macroNames = [...(HIGHLIGHT_BUILTIN_MACRO_GROUPS.find((group) => group.groupId === sectionId)?.macroNames || [])];
    const filteredMacroNames = macroNames.filter(matches);
    if (filteredMacroNames.length === 0) continue;
    const { sectionEl, bodyEl } = createMacroSection(state, text, sectionId, filteredMacroNames.length, hasActiveFilter);

    const listEl = document.createElement("div");
    listEl.className = "shader-viewer-v2-highlight-settings-macro-list";
    const rowDescription = text(state, HIGHLIGHT_MACRO_ROW_DESCRIPTION_KEY_BY_SECTION_ID[sectionId]);
    for (const macroName of filteredMacroNames) {
      const rowEl = document.createElement("div");
      rowEl.className = "shader-viewer-v2-highlight-settings-macro-row";

      const copyEl = document.createElement("div");
      copyEl.className = "shader-viewer-v2-highlight-settings-copy";
      const rowTitleEl = document.createElement("p");
      rowTitleEl.className = "shader-viewer-v2-highlight-settings-row-title";
      rowTitleEl.textContent = macroName;
      copyEl.appendChild(rowTitleEl);

      const enabled = state.highlightEnabledMacros.has(macroName);
      const toggleEl = createHighlightSettingsSwitch(
        state,
        text,
        enabled,
        state.highlightAnalysisBusy,
        text(state, "layout.highlightSettings.macros.toggle.aria", { macro: macroName }),
        () => callbacks.onToggleHighlightMacro(macroName),
      );

      // Compact list row (2026-11-27): the description is in the tooltip and
      // a click anywhere on the row flips the switch.
      rowEl.title = `${macroName}\n${rowDescription}`;
      rowEl.classList.toggle("is-on", enabled);
      rowEl.addEventListener("click", (event) => {
        if (event.target instanceof Element && event.target.closest("button")) return;
        toggleEl.click();
      });
      rowEl.appendChild(copyEl);
      rowEl.appendChild(toggleEl);
      listEl.appendChild(rowEl);
    }
    bodyEl.appendChild(listEl);
    sectionsEl.appendChild(sectionEl);
    renderedSectionCount += 1;
  }

  if (hasActiveFilter && renderedSectionCount === 0) {
    const emptyEl = document.createElement("p");
    emptyEl.className = "shader-viewer-v2-highlight-settings-empty";
    emptyEl.textContent = text(state, "layout.highlightSettings.macros.search.emptyFiltered");
    sectionsEl.appendChild(emptyEl);
  }
}
