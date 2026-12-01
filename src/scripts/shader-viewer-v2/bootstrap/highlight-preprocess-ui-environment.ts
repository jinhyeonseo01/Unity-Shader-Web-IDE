// R11 step 2 (2026-12-02): the rendering environment tab. Platform and
// quality preset on top, then sections in URP Asset inspector order. Setting
// names are Unity's inspector labels (English in the editor too); the scene
// assumptions and the frame are this tool's own words, so they are translated.
// Rules: rendering-environment.ts; evidence: docs/reviews/urp-settings-keywords-2026-12-01.md.
import { UNITY_PLATFORM_IDS, unityPlatformSource, type UnitySettings } from "../../../analysis-core/unit/unity-pass-unit";
import type { RenderingEnvironmentSettings, SceneAssumptions } from "../rendering-environment";
import type { HighlightPreprocessUiCallbacks, HighlightTextFn } from "./highlight-preprocess-ui";
import { createHighlightSettingsSwitch } from "./highlight-preprocess-ui-macros";
import { createSelectorRow } from "./highlight-selector-row";
import {
  RENDERING_QUALITY_PRESETS,
  detectRenderingQualityPresetId,
  environmentKeywords,
  type RenderingEnvironmentState,
} from "./rendering-environment-state";
import type { RuntimeState } from "./runtime-state";

type Group = "settings" | "scene" | "engine";
type Values = Record<string, string | number | boolean>;
type Control = {
  group: Group;
  key: string;
  label: string; // Unity label, or an i18n key for scene rows (labelKey)
  labelKey?: boolean;
  options?: ReadonlyArray<readonly [string, string]>; // value -> label; absent: a switch
  visible?: (env: RenderingEnvironmentState) => boolean;
};
type Section = { id: string; title: string; titleKey?: boolean; controls: Control[] };

const S = (key: keyof RenderingEnvironmentSettings, label: string, options?: Control["options"], visible?: Control["visible"]): Control =>
  ({ group: "settings", key, label, options, visible });
const deferred = (env: RenderingEnvironmentState) => env.settings.renderingPath === "deferred" || env.settings.renderingPath === "deferred-plus";
const hasDecal = (env: RenderingEnvironmentState) => env.settings.decal !== "none";

const SECTIONS: readonly Section[] = [
  {
    id: "rendering",
    title: "Rendering",
    controls: [
      S("renderingPath", "Rendering Path", [["forward", "Forward"], ["forward-plus", "Forward+"], ["deferred", "Deferred"], ["deferred-plus", "Deferred+"]]),
      S("accurateGbufferNormals", "Accurate G-buffer normals", undefined, deferred),
    ],
  },
  {
    id: "lighting",
    title: "Lighting",
    controls: [
      S("mainLightPerPixel", "Main Light: Per Pixel"),
      S("additionalLights", "Additional Lights", [["disabled", "Disabled"], ["per-vertex", "Per Vertex"], ["per-pixel", "Per Pixel"]]),
      S("renderingLayers", "Use Rendering Layers"),
      S("lightCookies", "Light Cookies"),
      S("mixedLighting", "Mixed Lighting"),
      S("reflectionProbeBlending", "Reflection Probe Blending"),
      S("reflectionProbeBoxProjection", "Reflection Probe Box Projection"),
      S("reflectionProbeAtlas", "Reflection Probe Atlas"),
      S("adaptiveProbeVolumes", "Light Probe System: Adaptive Probe Volumes"),
      S("probeVolumeShBands", "SH Bands", [["1", "L1"], ["2", "L2"]], (env) => env.settings.adaptiveProbeVolumes),
      S("shEvaluation", "SH Evaluation Mode", [["auto", "Auto"], ["per-vertex", "Per Vertex"], ["mixed", "Mixed"], ["per-pixel", "Per Pixel"]]),
    ],
  },
  {
    id: "shadows",
    title: "Shadows",
    controls: [
      S("mainLightShadows", "Main Light: Cast Shadows"),
      S("cascadeCount", "Cascade Count", [["1", "1"], ["2", "2"], ["3", "3"], ["4", "4"]], (env) => env.settings.mainLightShadows),
      S("additionalLightShadows", "Additional Lights: Cast Shadows"),
      S("softShadows", "Soft Shadows"),
      S("softShadowQuality", "Soft Shadow Quality", [["low", "Low"], ["medium", "Medium"], ["high", "High"]], (env) => env.settings.softShadows),
    ],
  },
  {
    id: "features",
    title: "Renderer Features",
    controls: [
      S("ssao", "Screen Space Ambient Occlusion"),
      S("ssaoAfterOpaque", "SSAO: After Opaque", undefined, (env) => env.settings.ssao),
      S("screenSpaceShadows", "Screen Space Shadows"),
      S("decal", "Decal: Technique", [["none", "—"], ["automatic", "Automatic"], ["dbuffer", "DBuffer"], ["screen-space", "Screen Space"]]),
      S("decalSurfaceData", "Decal: Surface Data", [["albedo", "Albedo"], ["albedo-normal", "Albedo Normal"], ["albedo-normal-maos", "Albedo Normal MAOS"]], hasDecal),
      S("decalLayers", "Decal: Use Rendering Layers", undefined, hasDecal),
    ],
  },
  {
    id: "other",
    title: "Other",
    controls: [
      S("gpuResidentDrawer", "GPU Resident Drawer"),
      S("lightmapBicubicSampling", "Lightmap Sampling: Bicubic"),
      S("reflectionProbeRotation", "Reflection Probe Rotation"),
      S("xrMobile", "XR: mobile (Quest, HoloLens)"),
    ],
  },
  {
    id: "engine",
    title: "Player · Graphics",
    controls: [
      { group: "engine", key: "colorSpace", label: "Color Space", options: [["linear", "Linear"], ["gamma", "Gamma"]] },
      { group: "engine", key: "lightmapEncoding", label: "Lightmap Encoding", options: [["low", "Low Quality"], ["normal", "Normal Quality"], ["high", "High Quality"]] },
      { group: "engine", key: "normalMapEncoding", label: "Normal Map Encoding", options: [["xyz", "XYZ"], ["dxt5nm", "DXT5nm-style"]] },
      { group: "engine", key: "shaderPrecision", label: "Shader Precision Model", options: [["platformDefault", "Platform default"], ["unified", "Unified"]] },
    ],
  },
  {
    id: "scene",
    title: "layout.highlightSettings.environment.section.scene",
    titleKey: true,
    controls: [
      ...(["mainLightCastsShadows", "mainLightSoftShadows", "additionalLightsVisible", "additionalLightsCastShadows", "cookieLights"] as const)
        .map((key): Control => ({ group: "scene", key, label: `layout.highlightSettings.environment.scene.${key}`, labelKey: true })),
      {
        group: "scene", key: "mixedLighting", label: "layout.highlightSettings.environment.scene.mixedLighting", labelKey: true,
        options: [["none", "—"], ["baked-indirect", "Baked Indirect"], ["subtractive", "Subtractive"], ["shadowmask", "Shadowmask"], ["distance-shadowmask", "Distance Shadowmask"]],
      },
      {
        group: "scene", key: "fog", label: "layout.highlightSettings.environment.scene.fog", labelKey: true,
        options: [["none", "—"], ["linear", "Linear"], ["exp", "Exponential"], ["exp2", "Exponential Squared"]],
      },
      { group: "scene", key: "msaa", label: "layout.highlightSettings.environment.scene.msaa", labelKey: true },
    ],
  },
];

const sectionOpen = new Map<string, boolean>([["rendering", true]]);

function valuesOf(env: RenderingEnvironmentState, group: Group): Values {
  return (group === "settings" ? env.settings : group === "scene" ? env.scene : env.engine) as unknown as Values;
}

function withValue(env: RenderingEnvironmentState, group: Group, key: string, value: string | number | boolean): RenderingEnvironmentState {
  if (group === "settings") return { ...env, settings: { ...env.settings, [key]: value } as RenderingEnvironmentSettings };
  if (group === "scene") return { ...env, scene: { ...env.scene, [key]: value } as SceneAssumptions };
  return { ...env, engine: { ...env.engine, [key]: value } as Required<UnitySettings> };
}

function createSwitchRow(state: RuntimeState, text: HighlightTextFn, label: string, on: boolean, onToggle: () => void): HTMLElement {
  const rowEl = document.createElement("div");
  rowEl.className = "shader-viewer-v2-highlight-settings-macro-row";
  rowEl.classList.toggle("is-on", on);
  const copyEl = document.createElement("div");
  copyEl.className = "shader-viewer-v2-highlight-settings-copy";
  const titleEl = document.createElement("p");
  titleEl.className = "shader-viewer-v2-highlight-settings-row-title";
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
  sectionEl.className = "shader-viewer-v2-highlight-settings-macro-group";
  sectionEl.open = sectionOpen.get(section.id) ?? false;
  sectionEl.addEventListener("toggle", () => sectionOpen.set(section.id, sectionEl.open));
  const summaryEl = document.createElement("summary");
  summaryEl.className = "shader-viewer-v2-highlight-settings-macro-group-head";
  const titleEl = document.createElement("span");
  titleEl.className = "shader-viewer-v2-highlight-settings-macro-group-title";
  titleEl.textContent = section.titleKey ? text(state, section.title as never) : section.title;
  summaryEl.appendChild(titleEl);
  const bodyEl = document.createElement("div");
  bodyEl.className = "shader-viewer-v2-highlight-settings-macro-group-body";
  sectionEl.append(summaryEl, bodyEl);
  return { sectionEl, bodyEl };
}

function createKeywordSummary(state: RuntimeState, text: HighlightTextFn, callbacks: HighlightPreprocessUiCallbacks): HTMLElement {
  const env = state.renderingEnvironment;
  const wrapEl = document.createElement("div");
  wrapEl.className = "shader-viewer-v2-rendering-environment-summary";
  const keywords = [...environmentKeywords(env, "forward")].sort();
  const titleEl = document.createElement("p");
  titleEl.className = "shader-viewer-v2-highlight-settings-row-title";
  titleEl.textContent = text(state, "layout.highlightSettings.environment.keywords");
  const listEl = document.createElement("p");
  listEl.className = "shader-viewer-v2-rendering-environment-keywords";
  listEl.textContent = keywords.length > 0 ? keywords.join(" ") : text(state, "layout.highlightSettings.environment.keywords.none");
  wrapEl.append(titleEl, listEl);

  const overrides = Object.entries(env.overrides);
  if (overrides.length > 0) {
    const overrideEl = document.createElement("p");
    overrideEl.className = "shader-viewer-v2-highlight-settings-row-description";
    overrideEl.textContent = text(state, "layout.highlightSettings.environment.overrides", {
      list: overrides.map(([name, on]) => `${on ? "+" : "−"}${name}`).join(" "),
    });
    const clearEl = document.createElement("button");
    clearEl.type = "button";
    clearEl.className = "shader-viewer-v2-btn shader-viewer-v2-btn--subtle";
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
  topEl.className = "shader-viewer-v2-highlight-settings-macro-list";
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
  const presetLabel = (id: string) => (id === "pc" ? "PC (PC_RPAsset)" : id === "mobile" ? "Mobile (Mobile_RPAsset)" : text(state, "layout.highlightSettings.environment.quality.custom"));
  const qualityTitle = text(state, "layout.highlightSettings.environment.quality");
  topEl.appendChild(createSelectorRow({
    key: "env:quality",
    title: qualityTitle,
    chip: presetId === "custom" ? presetLabel("custom") : presetId === "pc" ? "PC" : "Mobile",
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
    listEl.className = "shader-viewer-v2-highlight-settings-macro-list";
    for (const control of section.controls) {
      if (control.visible && !control.visible(env)) continue;
      listEl.appendChild(createControlRow(state, text, callbacks, control));
    }
    bodyEl.appendChild(listEl);
    hostEl.appendChild(sectionEl);
  }
  hostEl.appendChild(createKeywordSummary(state, text, callbacks));
}
