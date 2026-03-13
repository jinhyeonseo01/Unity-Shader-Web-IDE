import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { compileAndRunTsFixture } from "./_lib/run-ts-fixture-check.mjs";

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

async function compileAndRunFixture(repoRoot) {
  await compileAndRunTsFixture({
    repoRoot,
    fixtureRelPath: "tools/check-fixtures/check-project-symbol-hydration.fixture.ts",
    tempPrefix: ".tmp-check-project-symbol-hydration-",
  });
}

async function verifySourceContracts(repoRoot) {
  const bootstrapPath = path.join(repoRoot, "src", "scripts", "shader-viewer-v2", "bootstrap.ts");
  const hydrationControllerPath = path.join(repoRoot, "src", "scripts", "shader-viewer-v2", "bootstrap", "project-symbol-hydration-controller.ts");
  const runtimeStateFacadePath = path.join(repoRoot, "src", "scripts", "shader-viewer-v2", "bootstrap", "runtime-state.ts");
  const runtimeStateTypesPath = path.join(repoRoot, "src", "scripts", "shader-viewer-v2", "bootstrap", "runtime-state-types.ts");
  const generatorPath = path.join(repoRoot, "tools", "generate-shader-viewer-index-v2.mjs");

  const [bootstrapSource, hydrationControllerSource, runtimeStateFacadeSource, runtimeStateTypesSource, generatorSource] = await Promise.all([
    fs.readFile(bootstrapPath, "utf8"),
    fs.readFile(hydrationControllerPath, "utf8"),
    fs.readFile(runtimeStateFacadePath, "utf8"),
    fs.readFile(runtimeStateTypesPath, "utf8"),
    fs.readFile(generatorPath, "utf8"),
  ]);

  assert(
    bootstrapSource.includes("createProjectSymbolHydrationController(state")
      && bootstrapSource.includes("controller: \"project-symbol-hydration\"")
      && !bootstrapSource.includes("async function hydrateProjectSymbolsInBackground(")
      && !bootstrapSource.includes("async function requestProjectSymbolHydration("),
    "bootstrap.ts must delegate project symbol hydration to the extracted controller",
  );
  assert(
    hydrationControllerSource.includes("project-symbol-hydration-start")
      && hydrationControllerSource.includes("project-symbol-load-failed")
      && hydrationControllerSource.includes("project-symbol-configure-failed")
      && hydrationControllerSource.includes("project-symbol-install-success")
      && hydrationControllerSource.includes("tryRestoreInstalledProjectSymbols")
      && hydrationControllerSource.includes("projectSymbolRefreshFailed")
      && hydrationControllerSource.includes("projectSymbolLastFailurePhase")
      && hydrationControllerSource.includes("projectSymbolLastFailureKind")
      && hydrationControllerSource.includes("servedTreeMismatch")
      && hydrationControllerSource.includes("projectSymbolLastFailureMessage"),
    "project-symbol-hydration-controller.ts must split load/configure/install phases, preserve refresh warnings, and retain structured load failure kinds",
  );
  assert(
    runtimeStateFacadeSource.includes('from "./runtime-state-types"')
      && runtimeStateTypesSource.includes("projectSymbolRefreshFailed")
      && runtimeStateTypesSource.includes("projectSymbolLastFailurePhase")
      && runtimeStateTypesSource.includes("projectSymbolLastFailureKind")
      && runtimeStateTypesSource.includes("projectSymbolLastFailureMessage"),
    "runtime-state facade must re-export the split runtime-state-types contract for symbol-hydration failure tracking",
  );
  assert(
    generatorSource.includes("buildStableViewerV2PublishPaths")
      && generatorSource.includes("publishStableViewerV2Root")
      && generatorSource.includes("swapPublishedViewerV2Manifest")
      && generatorSource.includes("function buildDomainChunkPlan(versionDir, buildSegment, domain, symbols, references)")
      && generatorSource.includes('path.join("generated", versionDir, "viewer-v2", "builds", buildSegment, "domains", `${chunkKey}.json`)')
      && generatorSource.includes("viewer-v2.__staging__")
      && generatorSource.includes('path.join("generated", versionDir, "viewer-v2", "builds", publishPaths.buildSegment')
      && generatorSource.includes("return date.toISOString();")
      && generatorSource.includes("await fs.cp(stagingBuildRoot, liveBuildRoot, { recursive: true, force: true });")
      && generatorSource.includes("const liveBuildsRoot = path.join(liveRoot, \"builds\");")
      && generatorSource.includes("await swapPublishedViewerV2Manifest("),
    "generator must publish viewer-v2 through a stable live root, build-specific subtrees, manifest-last swap, and a run-unique buildVersion",
  );
}

async function main() {
  const scriptDir = path.dirname(fileURLToPath(import.meta.url));
  const repoRoot = path.resolve(scriptDir, "..");
  await verifySourceContracts(repoRoot);
  await compileAndRunFixture(repoRoot);
}

main().catch((error) => {
  process.stderr.write(`[check-project-symbol-hydration] error: ${String(error?.stack ?? error)}\n`);
  process.exitCode = 1;
});
