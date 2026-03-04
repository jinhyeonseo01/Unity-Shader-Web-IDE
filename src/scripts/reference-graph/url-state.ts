import type { RadialLayoutVersion, TraverseGraphMode } from "./reference-graph-core";

export function resolveLayoutVersionFromUrl(url: string = window.location.href): RadialLayoutVersion {
  // V2 hint: default to v2 unless caller explicitly asks for `?rg-layout=v1`.
  const value = new URL(url).searchParams.get("rg-layout");
  return value === "v1" ? "v1" : "v2";
}

export function resolveTraversalModeFromUrl(url: string = window.location.href): TraverseGraphMode {
  // Experimental toggle: `?rg-traversal=dfs` switches traversal order for one-off comparison.
  const value = new URL(url).searchParams.get("rg-traversal");
  return value === "dfs" ? "dfs" : "bfs";
}

export function resolveRepresentativeModeFromUrl(url: string = window.location.href): "v2" | "legacy" {
  const value = new URL(url).searchParams.get("rg-primary");
  return value === "legacy" ? "legacy" : "v2";
}
