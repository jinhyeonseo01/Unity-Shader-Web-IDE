import fs from "node:fs/promises";
import fsSync from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import ts from "typescript";

async function main() {
  const scriptDir = path.dirname(fileURLToPath(import.meta.url));
  const repoRoot = path.resolve(scriptDir, "..");
  const tempRoot = await fs.mkdtemp(path.join(repoRoot, ".tmp-check-intellisense-preprocess-"));
  const outDir = path.join(tempRoot, "out");
  const fixtureRel = "tools/check-intellisense-preprocess.fixture.ts";
  const fixturePath = path.join(repoRoot, fixtureRel);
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

    const emittedFixturePath = emittedFiles.find((fileName) => fileName.endsWith("check-intellisense-preprocess.fixture.js"));
    if (!emittedFixturePath) {
      throw new Error(`typescript emit did not produce fixture output\n${emittedFiles.join("\n")}`);
    }

    const runtimeHelperRelPaths = [
      "src/scripts/shader-viewer-v2/shared/callable-ranking-core.js",
    ];
    for (const helperRelPath of runtimeHelperRelPaths) {
      const helperSourcePath = path.join(repoRoot, helperRelPath);
      const helperOutPath = path.join(outDir, helperRelPath);
      if (!fsSync.existsSync(helperSourcePath)) continue;
      fsSync.mkdirSync(path.dirname(helperOutPath), { recursive: true });
      fsSync.copyFileSync(helperSourcePath, helperOutPath);
    }

    await import(pathToFileURL(emittedFixturePath).href);
  } finally {
    await fs.rm(tempRoot, { recursive: true, force: true });
  }
}

main().catch((error) => {
  process.stderr.write(`[check-intellisense-preprocess] error: ${String(error?.stack ?? error)}\n`);
  process.exitCode = 1;
});
