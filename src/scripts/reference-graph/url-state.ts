import type { TraverseGraphMode } from "./reference-graph-core";

export function resolveTraversalModeFromUrl(url: string = window.location.href): TraverseGraphMode {
  // Experimental toggle: `?rg-traversal=dfs` switches traversal order for one-off comparison.
  const value = new URL(url).searchParams.get("rg-traversal");
  return value === "dfs" ? "dfs" : "bfs";
}
