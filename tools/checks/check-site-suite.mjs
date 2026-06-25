import { runCommandSuite, pnpmScript } from "../_lib/run-command-suite.mjs";
import { resolveRepoRootFromTool } from "../_lib/tool-paths.mjs";

const repoRoot = resolveRepoRootFromTool(import.meta.url);

runCommandSuite({
  repoRoot,
  suiteName: "check-site-suite",
  commands: [
    pnpmScript("check"),
    pnpmScript("check:seo-indexability"),
    pnpmScript("check:ide-layout"),
    pnpmScript("check:cf-pages-limits"),
  ],
});
