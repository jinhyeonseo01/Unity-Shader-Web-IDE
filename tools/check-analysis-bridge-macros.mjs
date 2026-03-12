import fs from "node:fs/promises";
import fsSync from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import ts from "typescript";

export async function runAnalysisBridgeMacroChecks(repoRoot) {
  const tempRoot = await fs.mkdtemp(path.join(repoRoot, ".tmp-check-analysis-bridge-macros-"));
  const outDir = path.join(tempRoot, "out");
  const fixtureRel = "tools/check-analysis-bridge-macros.fixture.ts";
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

    const emittedFixturePath = emittedFiles.find((fileName) => fileName.endsWith("check-analysis-bridge-macros.fixture.js"));
    if (!emittedFixturePath) {
      throw new Error(`typescript emit did not produce fixture output\n${emittedFiles.join("\n")}`);
    }

    await import(pathToFileURL(emittedFixturePath).href);
  } finally {
    await fs.rm(tempRoot, { recursive: true, force: true });
  }
}

async function main() {
  const scriptDir = path.dirname(fileURLToPath(import.meta.url));
  const repoRoot = path.resolve(scriptDir, "..");
  await runAnalysisBridgeMacroChecks(repoRoot);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((error) => {
    process.stderr.write(`[check-analysis-bridge-macros] error: ${String(error?.stack ?? error)}\n`);
    process.exitCode = 1;
  });
}
