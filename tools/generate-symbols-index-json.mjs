import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

function toPosixPath(p) {
  return p.replace(/\\/g, "/");
}

async function exists(p) {
  try {
    await fs.access(p);
    return true;
  } catch {
    return false;
  }
}

function parseGeneratedAt(markdown) {
  // Matches: "- 생성일: 2026-02-18"
  const match = markdown.match(/^- 생성일:\s*([0-9]{4}-[0-9]{2}-[0-9]{2})\s*$/m);
  return match?.[1] ?? null;
}

function parseFunctionRow(line) {
  // Rows may contain `|` inside the params column (`||`, comments like `2|4|8`, etc),
  // so don't naively split by pipe. Instead, match the stable shape from both ends:
  // | [`Name`](...#fn-...-l123) | ... | [`<CORE>/...hlsl`](...) | [123](...) |
  const match = line.match(
    /^\|\s*\[`([^`]+)`\]\(([^)]+)\)[\s\S]*\|\s*\[`(<(?:URP|CORE)>\/[^`]+)`\]\([^)]+\)\s*\|\s*\[(\d+)\]\([^)]+\)\s*\|\s*$/,
  );
  if (!match) {
    return null;
  }

  const name = match[1];
  const nameHref = match[2];
  const alias = match[3];
  const lineNumber = Number.parseInt(match[4], 10);
  const anchor = nameHref.includes("#") ? nameHref.split("#")[1] : null;

  if (!name || !anchor || !alias || !Number.isFinite(lineNumber)) {
    return null;
  }

  return { name, alias, line: lineNumber, anchor };
}

async function generateForVersion({ repoRoot, versionDir }) {
  const functionsMdPath = path.join(
    repoRoot,
    "book",
    "generated",
    versionDir,
    "symbols",
    "functions.md",
  );

  if (!(await exists(functionsMdPath))) {
    return { versionDir, ok: false, reason: `missing: ${toPosixPath(functionsMdPath)}` };
  }

  const raw = await fs.readFile(functionsMdPath, "utf8");
  const normalized = raw.replace(/\r\n/g, "\n");
  const generatedAt = parseGeneratedAt(normalized);

  /** @type {Record<string, Array<{alias: string, line: number, anchor: string}>>} */
  const functions = Object.create(null);

  const lines = normalized.split("\n");
  for (const line of lines) {
    // Skip header/separator rows.
    if (!line.startsWith("| [`")) {
      continue;
    }
    if (line.includes("|---")) {
      continue;
    }

    const parsed = parseFunctionRow(line);
    if (!parsed) {
      continue;
    }

    const { name, alias, line: lineNumber, anchor } = parsed;
    const list = (functions[name] ??= []);
    list.push({ alias, line: lineNumber, anchor });
  }

  // Dedupe + stable sort for deterministic output.
  for (const name of Object.keys(functions)) {
    const seen = new Set();
    const deduped = [];
    for (const entry of functions[name]) {
      const key = `${entry.alias}#${entry.anchor}`;
      if (seen.has(key)) {
        continue;
      }
      seen.add(key);
      deduped.push(entry);
    }

    deduped.sort((a, b) => {
      const aliasCmp = a.alias.localeCompare(b.alias);
      if (aliasCmp !== 0) {
        return aliasCmp;
      }
      return a.line - b.line;
    });

    functions[name] = deduped;
  }

  const outDir = path.join(repoRoot, "book", "public", "generated", versionDir, "symbols");
  await fs.mkdir(outDir, { recursive: true });

  const outPath = path.join(outDir, "symbols.index.json");
  const payload = {
    versionDir,
    generatedAt,
    kind: "hlsl-symbol-index",
    functions,
  };

  await fs.writeFile(outPath, `${JSON.stringify(payload)}\n`, "utf8");

  return {
    versionDir,
    ok: true,
    outPath: toPosixPath(outPath),
    functionNames: Object.keys(functions).length,
  };
}

async function main() {
  const scriptDir = path.dirname(fileURLToPath(import.meta.url));
  const repoRoot = path.resolve(scriptDir, "..");

  const generatedRoot = path.join(repoRoot, "book", "generated");
  if (!(await exists(generatedRoot))) {
    // Non-fatal; repo may not have generated outputs yet.
    process.stdout.write(
      `[gen-symbols-index] skip: missing ${toPosixPath(generatedRoot)}\n`,
    );
    return;
  }

  const entries = await fs.readdir(generatedRoot, { withFileTypes: true });
  const versions = entries
    .filter((ent) => ent.isDirectory() && /^urp-[^/]+$/.test(ent.name))
    .map((ent) => ent.name)
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: "base" }));

  if (versions.length === 0) {
    process.stdout.write("[gen-symbols-index] skip: no urp-* dirs under book/generated\n");
    return;
  }

  const results = [];
  for (const versionDir of versions) {
    // eslint-disable-next-line no-await-in-loop
    results.push(await generateForVersion({ repoRoot, versionDir }));
  }

  const ok = results.filter((r) => r.ok);
  const skipped = results.filter((r) => !r.ok);

  for (const r of ok) {
    process.stdout.write(
      `[gen-symbols-index] wrote ${r.outPath} (functionNames=${r.functionNames})\n`,
    );
  }
  for (const r of skipped) {
    process.stdout.write(`[gen-symbols-index] skip ${r.versionDir}: ${r.reason}\n`);
  }
}

main().catch((err) => {
  process.stderr.write(`[gen-symbols-index] error: ${String(err?.stack ?? err)}\n`);
  process.exitCode = 1;
});
