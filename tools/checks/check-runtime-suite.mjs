import { runCommandSuite, nodeCheck } from "../_lib/run-command-suite.mjs";
import { resolveRepoRootFromTool } from "../_lib/tool-paths.mjs";

const repoRoot = resolveRepoRootFromTool(import.meta.url);

runCommandSuite({
  repoRoot,
  suiteName: "check-runtime-suite",
  commands: [
    nodeCheck("tools/checks/check-model-lifecycle.mjs"),
    nodeCheck("tools/checks/check-activity-progress.mjs"),
    nodeCheck("tools/checks/check-index-client-retry.mjs"),
    nodeCheck("tools/checks/check-workbench-recent-history.mjs"),
    nodeCheck("tools/checks/check-workspace-file-templates.mjs"),
    nodeCheck("tools/checks/check-workspace-persistence.mjs"),
    nodeCheck("tools/checks/check-include-graph-model.mjs"),
    nodeCheck("tools/checks/check-monaco-features.mjs"),
    nodeCheck("tools/checks/check-shaderlab-tokens.mjs"),
    nodeCheck("tools/checks/check-unused-dependencies.mjs"),
    nodeCheck("tools/checks/check-i18n.mjs"),
  ],
});
