import { runCommandSuite, nodeCheck } from "../_lib/run-command-suite.mjs";
import { resolveRepoRootFromTool } from "../_lib/tool-paths.mjs";

const repoRoot = resolveRepoRootFromTool(import.meta.url);

runCommandSuite({
  repoRoot,
  suiteName: "check-runtime-suite",
  commands: [
    nodeCheck("tools/checks/check-intellisense-v2.mjs"),
    nodeCheck("tools/checks/check-model-lifecycle.mjs"),
    nodeCheck("tools/checks/check-visible-semantic-request-state.mjs"),
    nodeCheck("tools/checks/check-visible-convergence-stage.mjs"),
    nodeCheck("tools/checks/check-workbench-recent-history.mjs"),
    nodeCheck("tools/checks/check-workspace-file-templates.mjs"),
    nodeCheck("tools/checks/check-ls-worker.mjs"),
    nodeCheck("tools/checks/check-precise-worker.mjs"),
    nodeCheck("tools/checks/check-symbol-index-loader.mjs"),
    nodeCheck("tools/checks/check-hlsl-parser.mjs"),
    nodeCheck("tools/checks/check-intellisense-preprocess.mjs"),
    nodeCheck("tools/checks/check-no-v1-viewer-runtime.mjs"),
    nodeCheck("tools/checks/check-clean-deploy-generator.mjs"),
  ],
});
