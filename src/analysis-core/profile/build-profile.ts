// Build profiles: which keyword of each keyword group is enabled.
//
// A `#pragma multi_compile*/shader_feature*/dynamic_branch*` line is one
// KeywordGroup. Exactly one option per group is selected ("_" = all off), so
// mutually exclusive keywords can never be enabled together.
// Unity defaults: multi_compile -> first option; shader_feature -> off.

import type { PragmaRecord } from "../preprocess/preprocessor";

export type KeywordGroupKind = "multi_compile" | "shader_feature" | "dynamic_branch";

export type KeywordGroup = {
  id: string; // `${fileId}:${line}`
  kind: KeywordGroupKind;
  directive: string; // e.g. "multi_compile_fragment", "shader_feature_local"
  local: boolean;
  stage: "all" | "vertex" | "fragment" | "hull" | "domain" | "geometry" | "raytracing";
  options: string[]; // "_" stands for "no keyword"
  fileId: string;
  line: number;
};

export type KeywordSelection = Record<string, string>; // group id -> selected option

const SHORTCUTS: Record<string, string[]> = {
  multi_compile_fog: ["_", "FOG_LINEAR", "FOG_EXP", "FOG_EXP2"],
  multi_compile_instancing: ["_", "INSTANCING_ON"],
};

export function parseKeywordGroups(pragmas: PragmaRecord[]): KeywordGroup[] {
  const groups: KeywordGroup[] = [];
  for (const pragma of pragmas) {
    if (!pragma.honored) continue;
    const words = pragma.text.split(/\s+/).filter(Boolean);
    const directive = words[0] ?? "";
    const base = { id: `${pragma.fileId}:${pragma.line}`, directive, fileId: pragma.fileId, line: pragma.line };
    if (SHORTCUTS[directive]) {
      groups.push({ ...base, kind: "multi_compile", local: false, stage: "all", options: [...SHORTCUTS[directive]] });
      continue;
    }
    const m = /^(multi_compile|shader_feature|dynamic_branch)((?:_[a-z]+)*)$/.exec(directive);
    if (!m) continue;
    const suffixes = m[2].split("_").filter(Boolean);
    const stage = (suffixes.find((s) => ["vertex", "fragment", "hull", "domain", "geometry", "raytracing"].includes(s)) ?? "all") as KeywordGroup["stage"];
    let options = words.slice(1).map((w) => (/^_+$/.test(w) ? "_" : w)).filter((w) => w === "_" || /^[A-Za-z_][A-Za-z0-9_]*$/.test(w));
    const kind = m[1] as KeywordGroupKind;
    // `shader_feature X` (and dynamic_branch X) implicitly means `_ X`
    if (kind !== "multi_compile" && options.length === 1 && options[0] !== "_") options = ["_", options[0]];
    if (options.length === 0) continue;
    groups.push({ ...base, kind, local: suffixes.includes("local"), stage, options: [...new Set(options)] });
  }
  return groups;
}

export function defaultSelection(groups: KeywordGroup[]): KeywordSelection {
  const selection: KeywordSelection = {};
  for (const group of groups) {
    selection[group.id] = group.kind === "multi_compile" ? group.options[0] : (group.options.includes("_") ? "_" : group.options[0]);
  }
  return selection;
}

// Keywords to #define for a selection. dynamic_branch groups are runtime
// branches and never produce #defines. Stage-specific groups apply only to
// their stage.
export function enabledKeywords(groups: KeywordGroup[], selection: KeywordSelection, stage: KeywordGroup["stage"] = "all"): string[] {
  const out = new Set<string>();
  for (const group of groups) {
    if (group.kind === "dynamic_branch") continue;
    if (group.stage !== "all" && stage !== "all" && group.stage !== stage) continue;
    const option = selection[group.id] ?? defaultSelection([group])[group.id];
    if (option && option !== "_" && group.options.includes(option)) out.add(option);
  }
  return [...out].sort();
}

// Selects `keyword` in its group (replacing the group's previous option).
export function withKeyword(groups: KeywordGroup[], selection: KeywordSelection, keyword: string): KeywordSelection {
  const next = { ...selection };
  for (const group of groups) {
    if (group.options.includes(keyword)) next[group.id] = keyword;
  }
  return next;
}

// The default profile plus one profile per non-default option of each group
// (single toggles, not the 2^n cartesian product).
export function singleToggleProfiles(groups: KeywordGroup[]): Array<{ id: string; selection: KeywordSelection }> {
  const base = defaultSelection(groups);
  const profiles = [{ id: "default", selection: base }];
  const seen = new Set<string>();
  for (const group of groups) {
    if (group.kind === "dynamic_branch") continue;
    for (const option of group.options) {
      if (option === base[group.id] || seen.has(option)) continue;
      seen.add(option);
      profiles.push({ id: option === "_" ? `${group.id}:off` : option, selection: { ...base, [group.id]: option } });
    }
  }
  return profiles;
}
