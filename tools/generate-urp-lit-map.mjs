import fs from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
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

function parseCliArgs(argv) {
  const result = {
    unityProjectRoot: ".",
    outputPath: "book/generated/urp-lit-map.md",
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
    } else if (token === "--output-path" || token === "-OutputPath") {
      result.outputPath = consumeNext() || result.outputPath;
    }
  }

  return result;
}

async function ensureDir(targetPath) {
  await fs.mkdir(targetPath, { recursive: true });
}

function extractIncludes(lines) {
  const set = new Set();
  for (const line of lines) {
    const match = /^\s*#\s*include(?:_with_pragmas)?\s+"([^"]+)"/.exec(line);
    if (match) {
      set.add(match[1]);
    }
  }
  return [...set].sort((a, b) => a.localeCompare(b));
}

function extractPasses(lines) {
  const passes = [];
  let inPass = false;
  let inHlsl = false;
  let passBraceDepth = 0;
  let passStarted = false;
  let passName = null;
  let lightMode = null;
  let passLines = [];

  for (const line of lines) {
    if (!inPass) {
      if (/^\s*Pass\b/.test(line)) {
        inPass = true;
        inHlsl = false;
        passBraceDepth = 0;
        passStarted = false;
        passName = null;
        lightMode = null;
        passLines = [line];
      }
      continue;
    }

    passLines.push(line);
    if (!passName) {
      const nameMatch = /^\s*Name\s+"([^"]+)"/.exec(line);
      if (nameMatch) {
        passName = nameMatch[1];
      }
    }
    if (!lightMode) {
      const lightMatch = /"LightMode"\s*=\s*"([^"]+)"/.exec(line);
      if (lightMatch) {
        lightMode = lightMatch[1];
      }
    }

    if (/^\s*(HLSLPROGRAM|CGPROGRAM)\b/.test(line)) {
      inHlsl = true;
    } else if (/^\s*(ENDHLSL|ENDCG)\b/.test(line)) {
      inHlsl = false;
    }

    if (!inHlsl) {
      const opens = (line.match(/\{/g) || []).length;
      const closes = (line.match(/\}/g) || []).length;
      passBraceDepth += opens - closes;
      if (!passStarted && opens > 0) {
        passStarted = true;
      }
      if (passStarted && passBraceDepth <= 0) {
        passes.push({
          name: passName,
          lightMode,
          includes: extractIncludes(passLines),
        });
        inPass = false;
      }
    }
  }

  return passes;
}

async function listSourceFiles(roots) {
  const files = [];

  async function walk(rootPath) {
    let entries = [];
    try {
      entries = await fs.readdir(rootPath, { withFileTypes: true });
    } catch {
      return;
    }
    for (const entry of entries) {
      const absolute = path.join(rootPath, entry.name);
      if (entry.isDirectory()) {
        // eslint-disable-next-line no-await-in-loop
        await walk(absolute);
      } else if (entry.isFile() && /\.(hlsl|cginc|shader)$/i.test(entry.name)) {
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

async function findDefinition(roots, symbol) {
  const escaped = symbol.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const patterns = [
    new RegExp(
      `^\\s*(?:inline\\s+)?(?:static\\s+)?(?!return\\b|if\\b|for\\b|while\\b|switch\\b|case\\b|break\\b|continue\\b)[A-Za-z_]\\w*\\s+${escaped}\\s*\\(`,
    ),
    new RegExp(`^\\s*#\\s*define\\s+${escaped}\\b`),
  ];

  const files = await listSourceFiles(roots);
  for (const file of files) {
    // eslint-disable-next-line no-await-in-loop
    const raw = await fs.readFile(file, "utf8");
    const lines = raw.split(/\r?\n/);
    for (let idx = 0; idx < lines.length; idx += 1) {
      const line = lines[idx];
      if (patterns.some((pattern) => pattern.test(line))) {
        return {
          file,
          line: idx + 1,
          text: line.trim(),
        };
      }
    }
  }
  return null;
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

function convertIncludeToAlias(includePath, includeContextFile, { urpRoot, coreRoot }) {
  const normalized = String(includePath || "").replace(/\\/g, "/").trim();
  if (!normalized) {
    return null;
  }

  if (normalized.startsWith("<URP>/") || normalized.startsWith("<CORE>/")) {
    return normalized;
  }

  const urpPrefix = "Packages/com.unity.render-pipelines.universal/";
  if (normalized.startsWith(urpPrefix)) {
    return `<URP>/${normalized.slice(urpPrefix.length)}`;
  }

  const corePrefix = "Packages/com.unity.render-pipelines.core/";
  if (normalized.startsWith(corePrefix)) {
    return `<CORE>/${normalized.slice(corePrefix.length)}`;
  }

  const candidates = [
    path.join(path.dirname(includeContextFile), normalized),
    urpRoot ? path.join(urpRoot, normalized) : "",
    coreRoot ? path.join(coreRoot, normalized) : "",
  ].filter(Boolean);

  for (const candidate of candidates) {
    if (candidate && path.isAbsolute(candidate) && existsSync(candidate)) {
      return convertSourcePathToAlias(candidate, { urpRoot, coreRoot });
    }
  }
  return null;
}

function formatIncludeBullet(includePath, { fromFile, versionRoot, includeContextFile, urpRoot, coreRoot }) {
  const alias = convertIncludeToAlias(includePath, includeContextFile, { urpRoot, coreRoot });
  if (alias) {
    const codeAbs = convertAliasToCodeDocAbsolutePath(alias, versionRoot);
    const link = getRelativePathForMarkdownLink(fromFile, codeAbs);
    return `- [\`${includePath}\`](${link})`;
  }
  return `- \`${includePath}\``;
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
    process.stderr.write("Warning: SRP Core package not found. Continuing without CORE source scan.\n");
  }

  const urpRoot = urpPackage.root;
  const coreRoot = corePackage?.root || null;
  const urpDirName = pipelineContext.versionDirName;
  const versionRoot = path.join(repoRoot, ...pipelineConfig.generatedRoot.split("/"), urpDirName);

  const litShaderPath = path.join(urpRoot, "Shaders", "Lit.shader");
  const litRaw = await fs.readFile(litShaderPath, "utf8");
  const lines = litRaw.split(/\r?\n/);
  const globalIncludes = extractIncludes(lines);
  const passes = extractPasses(lines);

  const symbols = [
    "LitPassVertex",
    "LitPassFragment",
    "InitializeInputData",
    "InitializeStandardLitSurfaceData",
    "UniversalFragmentPBR",
    "GetMainLight",
    "GetAdditionalLight",
    "GetAdditionalLightsCount",
    "TransformObjectToHClip",
  ];
  const searchRoots = [path.join(urpRoot, "ShaderLibrary"), path.join(urpRoot, "Shaders")];
  if (coreRoot) {
    searchRoots.push(path.join(coreRoot, "ShaderLibrary"));
  }

  const defs = [];
  for (const symbol of symbols) {
    // eslint-disable-next-line no-await-in-loop
    const def = await findDefinition(searchRoots, symbol);
    defs.push({
      symbol,
      file: def ? convertSourcePathToAlias(def.file, { urpRoot, coreRoot }) : null,
      line: def?.line ?? null,
      snippet: def?.text ?? null,
    });
  }

  const outputPath = path.resolve(args.outputPath);
  await ensureDir(path.dirname(outputPath));
  const now = formatLocalDate();
  const md = [];
  md.push("---");
  md.push('title: "URP Lit Map"');
  md.push(`description: "Unity ${urpDirName} Lit.shader Pass/LightMode/#include/핵심 심볼 정의 위치 모음."`);
  md.push("---");
  md.push("");
  md.push("# URP Lit Map");
  md.push("");
  md.push(`- 생성일: ${now}`);
  md.push("- URP 경로: `<URP>`");
  md.push("- Core 경로: `<CORE>`");
  md.push("- Lit.shader: `<URP>/Shaders/Lit.shader`");
  md.push(
    `- Code Browser: [code/index.md](${getRelativePathForMarkdownLink(outputPath, path.join(versionRoot, "code", "index.md"))})`,
  );
  md.push("");
  md.push("## All includes (unique scan)");
  md.push("");
  for (const includePath of globalIncludes) {
    md.push(
      formatIncludeBullet(includePath, {
        fromFile: outputPath,
        versionRoot,
        includeContextFile: litShaderPath,
        urpRoot,
        coreRoot,
      }),
    );
  }
  md.push("");
  md.push("## Passes (LightMode)");
  md.push("");
  md.push("| Name | LightMode | Includes count |");
  md.push("|---|---|---:|");
  for (const pass of passes) {
    md.push(`| ${pass.name || ""} | ${pass.lightMode || ""} | ${pass.includes.length} |`);
  }
  md.push("");
  for (const pass of passes) {
    md.push(`### Pass: ${pass.name || ""} (${pass.lightMode || ""})`);
    md.push("");
    for (const includePath of pass.includes) {
      md.push(
        formatIncludeBullet(includePath, {
          fromFile: outputPath,
          versionRoot,
          includeContextFile: litShaderPath,
          urpRoot,
          coreRoot,
        }),
      );
    }
    md.push("");
  }
  md.push("## Key symbol definition map");
  md.push("");
  md.push("| Symbol | File | Line |");
  md.push("|---|---|---:|");
  for (const row of defs) {
    if (!row.file) {
      md.push(`| \`${row.symbol}\` |  |  |`);
      continue;
    }
    const fileLink = getRelativePathForMarkdownLink(
      outputPath,
      convertAliasToCodeDocAbsolutePath(row.file, versionRoot),
    );
    const kind = guessDefKind(row.snippet || "");
    const anchor = newSymbolAnchorId(kind, row.symbol, row.line || 0);
    md.push(`| [\`${row.symbol}\`](${fileLink}#${anchor}) | [\`${row.file}\`](${fileLink}) | ${row.line || ""} |`);
  }
  md.push("");
  md.push("> NOTE: 이 파일은 자동 생성 결과입니다. 책의 설명(16장)과 함께 보되, 최종 판단은 URP 소스를 기준으로 하세요.");

  await fs.writeFile(outputPath, `${md.join("\n")}\n`, "utf8");
  process.stdout.write(`Wrote: ${outputPath}\n`);
}

main().catch((error) => {
  process.stderr.write(`[generate-urp-lit-map] error: ${String(error?.stack ?? error)}\n`);
  process.exitCode = 1;
});
