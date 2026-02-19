import fs from "node:fs/promises";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import {
  convertAliasToCodeDocAbsolutePath,
  convertSourcePathToAlias,
  getRelativePathForMarkdownLink,
  newSymbolAnchorId,
} from "./_lib/generated-code-nav.mjs";
import {
  getGeneratedPipelineConfig,
  getGeneratedPipelinePackage,
  resolveGeneratedPipelineContext,
} from "./_lib/generated-pipeline-context.mjs";
import { formatLocalDate } from "./_lib/date-format.mjs";

const DEFAULT_SYMBOLS = [
  "TransformObjectToHClip",
  "GetVertexPositionInputs",
  "GetVertexNormalInputs",
  "LitPassVertex",
  "LitPassFragment",
  "InitializeInputData",
  "InitializeStandardLitSurfaceData",
  "UniversalFragmentPBR",
  "GetMainLight",
  "GetAdditionalLight",
  "GetAdditionalLightsCount",
  "USE_CLUSTER_LIGHT_LOOP",
  "LIGHT_LOOP_BEGIN",
  "LIGHT_LOOP_END",
  "_CLUSTER_LIGHT_LOOP",
];

function parseCliArgs(argv) {
  const result = {
    unityProjectRoot: ".",
    symbols: [...DEFAULT_SYMBOLS],
    maxRefsPerSymbol: 30,
    outputPath: "",
  };

  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    const next = argv[i + 1];
    const consumeNext = () => {
      i += 1;
      return next;
    };

    if (token === "--unity-project-root" || token === "-UnityProjectRoot") {
      result.unityProjectRoot = consumeNext() || ".";
    } else if (token === "--max-refs-per-symbol" || token === "-MaxRefsPerSymbol") {
      const value = Number.parseInt(consumeNext() || "30", 10);
      if (Number.isFinite(value) && value > 0) {
        result.maxRefsPerSymbol = value;
      }
    } else if (token === "--output-path" || token === "-OutputPath") {
      result.outputPath = consumeNext() || "";
    } else if (token === "--symbols" || token === "-Symbols") {
      const value = consumeNext() || "";
      const parsed = value
        .split(",")
        .map((entry) => entry.trim())
        .filter(Boolean);
      if (parsed.length > 0) {
        result.symbols = parsed;
      }
    }
  }

  return result;
}

async function ensureDir(targetPath) {
  await fs.mkdir(targetPath, { recursive: true });
}

function canUseRipgrep() {
  const out = spawnSync("rg", ["--version"], { encoding: "utf8" });
  return out.status === 0;
}

function parseRgLine(line) {
  const match = /^(.+?):(\d+):(.*)$/.exec(line);
  if (!match) {
    return null;
  }
  return {
    file: match[1],
    line: Number.parseInt(match[2], 10),
    text: match[3].trim(),
  };
}

function findLinesRg(pattern, roots, max) {
  const args = ["-n", "--no-heading", pattern, ...roots];
  const out = spawnSync("rg", args, { encoding: "utf8" });
  if (out.status !== 0 && out.status !== 1) {
    throw new Error(out.stderr || "rg failed");
  }
  const lines = (out.stdout || "")
    .split(/\r?\n/)
    .filter(Boolean)
    .slice(0, max);
  return lines;
}

async function listFilesRecursively(roots) {
  const files = [];

  async function walk(root) {
    let entries = [];
    try {
      entries = await fs.readdir(root, { withFileTypes: true });
    } catch {
      return;
    }
    for (const entry of entries) {
      const absolute = path.join(root, entry.name);
      if (entry.isDirectory()) {
        // eslint-disable-next-line no-await-in-loop
        await walk(absolute);
      } else if (entry.isFile()) {
        files.push(absolute);
      }
    }
  }

  for (const root of roots) {
    // eslint-disable-next-line no-await-in-loop
    await walk(root);
  }
  return files;
}

async function findLinesFallback(pattern, roots, max) {
  const regex = new RegExp(pattern);
  const files = await listFilesRecursively(roots);
  const out = [];

  for (const file of files) {
    // eslint-disable-next-line no-await-in-loop
    const raw = await fs.readFile(file, "utf8");
    const lines = raw.split(/\r?\n/);
    for (let lineNo = 1; lineNo <= lines.length; lineNo += 1) {
      const line = lines[lineNo - 1];
      if (regex.test(line)) {
        out.push(`${file}:${lineNo}:${line.trim()}`);
        if (out.length >= max) {
          return out;
        }
      }
    }
  }

  return out;
}

async function findLines(pattern, roots, max) {
  if (canUseRipgrep()) {
    return findLinesRg(pattern, roots, max);
  }
  return findLinesFallback(pattern, roots, max);
}

function guessDefKind(text) {
  if (/^\s*#\s*define\b/.test(text)) {
    return "mc";
  }
  if (/^\s*struct\b/.test(text)) {
    return "st";
  }
  return "fn";
}

function getCodeFileLink(aliasPath, fromFile, versionRoot) {
  const codeAbs = convertAliasToCodeDocAbsolutePath(aliasPath, versionRoot);
  return getRelativePathForMarkdownLink(fromFile, codeAbs);
}

async function main() {
  const args = parseCliArgs(process.argv.slice(2));
  const scriptDir = path.dirname(fileURLToPath(import.meta.url));
  const repoRoot = path.resolve(scriptDir, "..");
  const pipelineConfig = await getGeneratedPipelineConfig(repoRoot);
  const pipelineContext = await resolveGeneratedPipelineContext({
    projectRoot: args.unityProjectRoot,
    repoRoot,
    config: pipelineConfig,
  });

  const urpPackage = getGeneratedPipelinePackage(pipelineContext.packages, "URP");
  if (!urpPackage?.root) {
    throw new Error(`URP package not found under: ${pipelineContext.projectRoot}`);
  }

  const corePackage = getGeneratedPipelinePackage(pipelineContext.packages, "CORE");
  if (!corePackage?.root) {
    throw new Error(`SRP Core package not found under: ${pipelineContext.projectRoot}`);
  }

  const urpRoot = urpPackage.root;
  const coreRoot = corePackage.root;
  const urpVersion = urpPackage.version;
  const coreVersion = corePackage.version;
  const urpDirName = pipelineContext.versionDirName;
  const versionRoot = path.join(repoRoot, ...pipelineConfig.generatedRoot.split("/"), urpDirName);

  let outPath = args.outputPath || "";
  if (!outPath.trim()) {
    outPath = path.join(versionRoot, "xref", "lit-key-symbols.md");
  }
  outPath = path.resolve(outPath);
  await ensureDir(path.dirname(outPath));

  const roots = [
    path.join(urpRoot, "ShaderLibrary"),
    path.join(urpRoot, "Shaders"),
    path.join(coreRoot, "ShaderLibrary"),
  ];

  const now = formatLocalDate();
  const md = [];
  md.push("---");
  md.push('title: "URP HLSL Xref: Lit key symbols"');
  md.push(`description: "Unity ${urpDirName} Lit 학습 핵심 심볼 정의/참조 위치 모음."`);
  md.push("---");
  md.push("");
  md.push("# URP HLSL Xref: Lit key symbols");
  md.push("");
  md.push(`- 생성일: ${now}`);
  md.push(`- URP 버전: "${urpVersion}"`);
  md.push(`- Core 버전: "${coreVersion}"`);
  md.push(`- URP 소스: \`${convertSourcePathToAlias(urpRoot, { urpRoot, coreRoot })}\``);
  md.push(`- Core 소스: \`${convertSourcePathToAlias(coreRoot, { urpRoot, coreRoot })}\``);
  md.push(
    `- Code Browser: [code/index.md](${getRelativePathForMarkdownLink(outPath, path.join(versionRoot, "code", "index.md"))})`,
  );
  md.push("");

  for (const symbol of args.symbols) {
    const escaped = symbol.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    md.push(`## \`${symbol}\``);
    md.push("");

    const defPatterns = [
      `^\\s*#\\s*define\\s+${escaped}\\b`,
      `^\\s*struct\\s+${escaped}\\b`,
      `^\\s*(?:inline\\s+)?(?:static\\s+)?[A-Za-z_][\\w<>\\s\\*&]*\\b${escaped}\\b\\s*\\(`,
    ];

    const defLines = [];
    for (const pattern of defPatterns) {
      // eslint-disable-next-line no-await-in-loop
      const lines = await findLines(pattern, roots, 50);
      defLines.push(...lines);
    }

    const defRows = [];
    for (const line of [...new Set(defLines)]) {
      const parsed = parseRgLine(line);
      if (!parsed) {
        continue;
      }
      if (/^\s*(return|if|for|while|switch|case|break|continue)\b/.test(parsed.text)) {
        continue;
      }
      defRows.push({
        file: convertSourcePathToAlias(parsed.file, { urpRoot, coreRoot }),
        line: parsed.line,
        text: parsed.text,
      });
    }

    if (defRows.length > 0) {
      md.push("**Definitions**");
      for (const row of defRows
        .sort((a, b) => (a.file === b.file ? a.line - b.line : a.file.localeCompare(b.file)))
        .slice(0, 10)) {
        const kind = guessDefKind(row.text);
        const fileLink = getCodeFileLink(row.file, outPath, versionRoot);
        const anchor = newSymbolAnchorId(kind, symbol, row.line);
        md.push(`- [\`${row.file}:${row.line}\`](${fileLink}#${anchor}) — \`${row.text}\``);
      }
      md.push("");
    } else {
      md.push("**Definitions**");
      md.push("- (not found)");
      md.push("");
    }

    const refLines = await findLines(`\\b${escaped}\\b`, roots, args.maxRefsPerSymbol + 200);
    const refs = [];
    for (const line of refLines) {
      const parsed = parseRgLine(line);
      if (!parsed) {
        continue;
      }
      const text = parsed.text;
      if (new RegExp(`^\\s*#\\s*define\\s+${escaped}\\b`).test(text)) {
        continue;
      }
      if (new RegExp(`^\\s*struct\\s+${escaped}\\b`).test(text)) {
        continue;
      }
      if (
        new RegExp(`^\\s*(?:inline\\s+)?(?:static\\s+)?[A-Za-z_][\\w<>\\s\\*&]*\\b${escaped}\\b\\s*\\(`).test(text)
        && !/^\s*(return|if|for|while|switch|case|break|continue)\b/.test(text)
      ) {
        continue;
      }

      refs.push({
        file: convertSourcePathToAlias(parsed.file, { urpRoot, coreRoot }),
        line: parsed.line,
        text,
      });
      if (refs.length >= args.maxRefsPerSymbol) {
        break;
      }
    }

    md.push(`**References (top ${args.maxRefsPerSymbol})**`);
    if (refs.length === 0) {
      md.push("- (no refs)");
    } else {
      for (const row of refs.sort((a, b) => (a.file === b.file ? a.line - b.line : a.file.localeCompare(b.file)))) {
        const fileLink = getCodeFileLink(row.file, outPath, versionRoot);
        md.push(`- [\`${row.file}:${row.line}\`](${fileLink}#code) — \`${row.text}\``);
      }
    }
    md.push("");
  }

  md.push("> NOTE: 자동 생성 파일입니다. 최종 판단은 로컬 URP/Core 소스를 기준으로 하세요.");
  await fs.writeFile(outPath, `${md.join("\n")}\n`, "utf8");
  process.stdout.write(`Wrote: ${outPath}\n`);
}

main().catch((error) => {
  process.stderr.write(`[generate-urp-hlsl-xref] error: ${String(error?.stack ?? error)}\n`);
  process.exitCode = 1;
});
