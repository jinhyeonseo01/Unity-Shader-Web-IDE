import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

function parseCliArgs(argv) {
  const result = { unityProjectRoot: ".", versionDir: "" };
  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    const next = argv[i + 1];
    const consumeNext = () => {
      i += 1;
      return next;
    };
    if (token === "--unity-project-root" || token === "-UnityProjectRoot") {
      result.unityProjectRoot = consumeNext() || ".";
      continue;
    }
    if (token === "--version-dir") {
      result.versionDir = consumeNext() || "";
    }
  }
  return result;
}

function runNodeScript(repoRoot, scriptName, args) {
  const scriptPath = path.join(repoRoot, "tools", scriptName);
  const result = spawnSync(process.execPath, [scriptPath, ...args], {
    cwd: repoRoot,
    stdio: "inherit",
    encoding: "utf8",
  });
  if (result.status !== 0) {
    throw new Error(`Failed: node tools/${scriptName} ${args.join(" ")}`.trim());
  }
}

async function main() {
  const args = parseCliArgs(process.argv.slice(2));
  const scriptDir = path.dirname(fileURLToPath(import.meta.url));
  const repoRoot = path.resolve(scriptDir, "..");
  const sharedArgs = ["--unity-project-root", args.unityProjectRoot];
  if (args.versionDir) {
    sharedArgs.push("--version-dir", args.versionDir);
  }

  runNodeScript(repoRoot, "generate-shader-viewer-index-v2.mjs", sharedArgs);
  runNodeScript(repoRoot, "verify-shader-viewer-index-v2.mjs", []);
}

main().catch((error) => {
  process.stderr.write(`[generate-all] error: ${String(error?.stack ?? error)}\n`);
  process.exitCode = 1;
});
