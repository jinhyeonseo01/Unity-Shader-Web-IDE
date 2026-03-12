import fs from "node:fs/promises";
import fsSync from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import ts from "typescript";

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

async function compileAndRunFixture(repoRoot) {
  const tempRoot = await fs.mkdtemp(path.join(repoRoot, ".tmp-check-project-symbol-hydration-"));
  const outDir = path.join(tempRoot, "out");
  const fixturePath = path.join(repoRoot, "tools", "check-project-symbol-hydration.fixture.ts");
  const tempTsconfigPath = path.join(tempRoot, "tsconfig.json");

  try {
    const tempTsconfig = {
      compilerOptions: {
        target: "ES2022",
        module: "CommonJS",
        moduleResolution: "Node",
        lib: ["ES2022", "DOM"],
        noEmit: false,
        rootDir: repoRoot,
        outDir,
        baseUrl: repoRoot,
        skipLibCheck: true,
        esModuleInterop: true,
        allowSyntheticDefaultImports: true,
        resolveJsonModule: true,
        types: ["node"],
      },
      include: [fixturePath],
    };
    await fs.writeFile(tempTsconfigPath, JSON.stringify(tempTsconfig, null, 2), "utf8");

    const parsed = ts.parseJsonConfigFileContent(tempTsconfig, ts.sys, repoRoot, undefined, tempTsconfigPath);
    const program = ts.createProgram({
      rootNames: parsed.fileNames,
      options: parsed.options,
    });
    const emittedFiles = [];
    const emitResult = program.emit(undefined, (fileName, data) => {
      emittedFiles.push(fileName);
      fsSync.mkdirSync(path.dirname(fileName), { recursive: true });
      fsSync.writeFileSync(fileName, data, "utf8");
    });
    const diagnostics = ts.getPreEmitDiagnostics(program).concat(emitResult.diagnostics);
    if (emitResult.emitSkipped) {
      const host = {
        getCanonicalFileName: (fileName) => fileName,
        getCurrentDirectory: () => repoRoot,
        getNewLine: () => "\n",
      };
      throw new Error(`typescript emit failed\n${ts.formatDiagnosticsWithColorAndContext(diagnostics, host)}`);
    }

    const emittedFixturePath = emittedFiles.find((fileName) => fileName.endsWith("check-project-symbol-hydration.fixture.js"));
    if (!emittedFixturePath) {
      throw new Error(`typescript emit did not produce fixture output\n${emittedFiles.join("\n")}`);
    }

    await import(pathToFileURL(emittedFixturePath).href);
  } finally {
    await fs.rm(tempRoot, { recursive: true, force: true });
  }
}

async function verifySourceContracts(repoRoot) {
  const bootstrapPath = path.join(repoRoot, "src", "scripts", "shader-viewer-v2", "bootstrap.ts");
  const hydrationControllerPath = path.join(repoRoot, "src", "scripts", "shader-viewer-v2", "bootstrap", "project-symbol-hydration-controller.ts");
  const runtimeStatePath = path.join(repoRoot, "src", "scripts", "shader-viewer-v2", "bootstrap", "runtime-state.ts");
  const generatorPath = path.join(repoRoot, "tools", "generate-shader-viewer-index-v2.mjs");

  const [bootstrapSource, hydrationControllerSource, runtimeStateSource, generatorSource] = await Promise.all([
    fs.readFile(bootstrapPath, "utf8"),
    fs.readFile(hydrationControllerPath, "utf8"),
    fs.readFile(runtimeStatePath, "utf8"),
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
    runtimeStateSource.includes("projectSymbolRefreshFailed")
      && runtimeStateSource.includes("projectSymbolLastFailurePhase")
      && runtimeStateSource.includes("projectSymbolLastFailureKind")
      && runtimeStateSource.includes("projectSymbolLastFailureMessage"),
    "runtime-state.ts must track refresh failure plus last failure phase/kind/message for symbol hydration",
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
