import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { collectUnityLanguageCatalog } from "./collect-unity-language-catalog.mjs";

const SCHEMA_VERSION = "2.0";
const DEFAULT_SYMBOL_CHUNK_TARGET_BYTES = 1024 * 1024;
const SYMBOL_CHUNK_TARGET_BYTES = Number.isInteger(Number(process.env.SHADER_VIEWER_V2_SYMBOL_CHUNK_TARGET_BYTES))
  && Number(process.env.SHADER_VIEWER_V2_SYMBOL_CHUNK_TARGET_BYTES) >= 128 * 1024
  ? Number(process.env.SHADER_VIEWER_V2_SYMBOL_CHUNK_TARGET_BYTES)
  : DEFAULT_SYMBOL_CHUNK_TARGET_BYTES;

function parseCliArgs(argv) {
  const result = {
    unityProjectRoot: ".",
    versionDir: "",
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
      continue;
    }
    if (token === "--version-dir") {
      result.versionDir = consumeNext() || "";
    }
  }
  return result;
}

function toPosix(value) {
  return String(value || "").replace(/\\/g, "/");
}

function pad2(value) {
  return String(value).padStart(2, "0");
}

// Local-time build marker truncated to minutes for cache/version checks.
function buildLocalBuildVersion(date = new Date()) {
  const year = date.getFullYear();
  const month = pad2(date.getMonth() + 1);
  const day = pad2(date.getDate());
  const hour = pad2(date.getHours());
  const minute = pad2(date.getMinutes());
  return `${year}-${month}-${day}T${hour}:${minute}`;
}

async function exists(targetPath) {
  try {
    await fs.access(targetPath);
    return true;
  } catch {
    return false;
  }
}

function hashString(input) {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash += (hash << 1) + (hash << 4) + (hash << 7) + (hash << 8) + (hash << 24);
  }
  return `h${(hash >>> 0).toString(16)}`;
}

function makeRange(startLine, startCol, endLine, endCol) {
  return {
    start: { line: startLine, col: startCol },
    end: { line: endLine, col: endCol },
  };
}

function stripLineComment(line) {
  const idx = line.indexOf("//");
  return idx >= 0 ? line.slice(0, idx) : line;
}

function findBraceEnd(lines, startLine, endLine) {
  let depth = 0;
  let started = false;
  for (let lineNo = startLine; lineNo <= endLine; lineNo += 1) {
    const text = stripLineComment(lines[lineNo - 1] || "");
    for (const ch of text) {
      if (ch === "{") {
        depth += 1;
        started = true;
      } else if (ch === "}") {
        depth -= 1;
        if (started && depth <= 0) {
          return lineNo;
        }
      }
    }
  }
  return startLine;
}

function parseEmbeddedBlocksFromSource(lines, fileId) {
  const blocks = [];
  let active = null;
  for (let lineNo = 1; lineNo <= lines.length; lineNo += 1) {
    const line = stripLineComment(lines[lineNo - 1] || "").trim().toUpperCase();
    if (!active) {
      const match = /^(HLSLPROGRAM|HLSLINCLUDE|CGPROGRAM|CGINCLUDE)\b/.exec(line);
      if (match) {
        const startKeyword = match[1];
        active = {
          blockId: `block:${fileId}:${lineNo}`,
          startKeyword,
          startLine: lineNo,
          contentStartLine: lineNo + 1,
          endKeyword: startKeyword.startsWith("CG") ? "ENDCG" : "ENDHLSL",
        };
      }
      continue;
    }
    if (line.startsWith(active.endKeyword)) {
      blocks.push({
        blockId: active.blockId,
        kind: "embedded-hlsl",
        hostStartLine: active.startLine,
        hostEndLine: lineNo,
        contentStartLine: active.contentStartLine,
        contentEndLine: Math.max(active.contentStartLine, lineNo - 1),
        startKeyword: active.startKeyword,
        endKeyword: active.endKeyword,
      });
      active = null;
    }
  }
  if (active) {
    blocks.push({
      blockId: active.blockId,
      kind: "embedded-hlsl",
      hostStartLine: active.startLine,
      hostEndLine: lines.length,
      contentStartLine: active.contentStartLine,
      contentEndLine: lines.length,
      startKeyword: active.startKeyword,
      endKeyword: active.endKeyword,
    });
  }
  return blocks;
}

function parseSupplementalSymbols({ fileId, source, language }) {
  const lines = source.replace(/\r\n/g, "\n").split("\n");
  const symbols = [];
  const references = [];
  const localScopes = [
    {
      scopeId: `scope:file:${fileId}`,
      fileId,
      parentScopeId: null,
      startLine: 1,
      endLine: Math.max(lines.length, 1),
      kind: "file",
    },
  ];

  for (let lineNo = 1; lineNo <= lines.length; lineNo += 1) {
    const lineRaw = lines[lineNo - 1] || "";
    const line = stripLineComment(lineRaw);

    const pragmaMatch = /^\s*#\s*pragma\s+([A-Za-z_][A-Za-z0-9_]*)/.exec(line);
    if (pragmaMatch) {
      const name = pragmaMatch[1];
      const col = line.indexOf(name) + 1;
      const symbolId = `symv2:pragma:${name}:${fileId}:${lineNo}:${col}`;
      symbols.push({
        symbolId,
        fileId,
        kind: "pragma",
        name,
        range: makeRange(lineNo, col, lineNo, col + name.length),
        detail: "#pragma",
        scopeId: `scope:file:${fileId}`,
        containerSymbolId: null,
        overloadGroupId: null,
        signatureHash: null,
        stageMask: ["any"],
        sourceKind: "generated",
      });
      references.push({
        refId: `refv2:def:${symbolId}`,
        symbolId,
        fileId,
        name,
        range: makeRange(lineNo, col, lineNo, col + name.length),
        refKind: "definition",
        accessMode: "definition",
        contextScopeId: `scope:file:${fileId}`,
      });
    }

    const typedefMatch = /^\s*typedef\s+(.+?)\s+([A-Za-z_][A-Za-z0-9_]*)\s*;/.exec(line);
    if (typedefMatch) {
      const name = typedefMatch[2];
      const col = line.indexOf(name) + 1;
      const symbolId = `symv2:type-alias:${name}:${fileId}:${lineNo}:${col}`;
      symbols.push({
        symbolId,
        fileId,
        kind: "type-alias",
        name,
        range: makeRange(lineNo, col, lineNo, col + name.length),
        detail: typedefMatch[1].trim(),
        scopeId: `scope:file:${fileId}`,
        containerSymbolId: null,
        overloadGroupId: null,
        signatureHash: null,
        stageMask: ["any"],
        sourceKind: "generated",
      });
      references.push({
        refId: `refv2:def:${symbolId}`,
        symbolId,
        fileId,
        name,
        range: makeRange(lineNo, col, lineNo, col + name.length),
        refKind: "definition",
        accessMode: "definition",
        contextScopeId: `scope:file:${fileId}`,
      });
    }

    const fnMatch = /^\s*([A-Za-z_][A-Za-z0-9_<>\[\]\s]*)\s+([A-Za-z_][A-Za-z0-9_]*)\s*\(([^)]*)\)\s*(?=\{|$)/.exec(line);
    if (fnMatch && !/^\s*(if|for|while|switch)\b/.test(line)) {
      const fnName = fnMatch[2];
      const fnCol = line.indexOf(fnName) + 1;
      const fnSymbolId = `symv2:function:${fnName}:${fileId}:${lineNo}:${fnCol}`;
      const signature = `${fnMatch[1].trim()} ${fnName}(${fnMatch[3].trim()})`;
      const fnScopeId = `scope:function:${fileId}:${lineNo}:${fnName}`;
      symbols.push({
        symbolId: fnSymbolId,
        fileId,
        kind: "function",
        name: fnName,
        range: makeRange(lineNo, fnCol, lineNo, fnCol + fnName.length),
        detail: fnMatch[1].trim(),
        signature,
        scopeId: fnScopeId,
        containerSymbolId: null,
        overloadGroupId: `ovl:${fileId}:${fnName}`,
        signatureHash: hashString(signature),
        stageMask: ["any"],
        sourceKind: "generated",
      });
      references.push({
        refId: `refv2:def:${fnSymbolId}`,
        symbolId: fnSymbolId,
        fileId,
        name: fnName,
        range: makeRange(lineNo, fnCol, lineNo, fnCol + fnName.length),
        refKind: "definition",
        accessMode: "definition",
        contextScopeId: fnScopeId,
      });
      localScopes.push({
        scopeId: fnScopeId,
        fileId,
        parentScopeId: `scope:file:${fileId}`,
        startLine: lineNo,
        endLine: findBraceEnd(lines, lineNo, lines.length),
        kind: "function",
      });

      const params = fnMatch[3]
        .split(",")
        .map((value) => value.trim())
        .filter(Boolean);
      for (const param of params) {
        const tokens = param.split(/\s+/).filter(Boolean);
        const paramName = tokens.at(-1);
        if (!paramName || !/^[A-Za-z_][A-Za-z0-9_]*$/.test(paramName)) continue;
        const col = line.indexOf(paramName);
        const pos = col >= 0 ? col + 1 : fnCol;
        const symbolId = `symv2:parameter:${paramName}:${fileId}:${lineNo}:${pos}`;
        symbols.push({
          symbolId,
          fileId,
          kind: "parameter",
          name: paramName,
          range: makeRange(lineNo, pos, lineNo, pos + paramName.length),
          detail: tokens.slice(0, -1).join(" "),
          scopeId: fnScopeId,
          containerSymbolId: fnSymbolId,
          overloadGroupId: null,
          signatureHash: null,
          stageMask: ["any"],
          sourceKind: "generated",
        });
        references.push({
          refId: `refv2:def:${symbolId}`,
          symbolId,
          fileId,
          name: paramName,
          range: makeRange(lineNo, pos, lineNo, pos + paramName.length),
          refKind: "definition",
          accessMode: "definition",
          contextScopeId: fnScopeId,
        });
      }
    }

    const structMatch = /^\s*struct\s+([A-Za-z_][A-Za-z0-9_]*)\b/.exec(line);
    if (structMatch) {
      const name = structMatch[1];
      const nameCol = line.indexOf(name) + 1;
      const structEnd = findBraceEnd(lines, lineNo, lines.length);
      const structId = `symv2:struct:${name}:${fileId}:${lineNo}:${nameCol}`;
      const structScopeId = `scope:struct:${fileId}:${lineNo}:${name}`;
      symbols.push({
        symbolId: structId,
        fileId,
        kind: "struct",
        name,
        range: makeRange(lineNo, nameCol, structEnd, (lines[structEnd - 1] || "").length + 1),
        detail: "Struct",
        scopeId: structScopeId,
        containerSymbolId: null,
        overloadGroupId: null,
        signatureHash: null,
        stageMask: ["any"],
        sourceKind: "generated",
      });
      references.push({
        refId: `refv2:def:${structId}`,
        symbolId: structId,
        fileId,
        name,
        range: makeRange(lineNo, nameCol, structEnd, (lines[structEnd - 1] || "").length + 1),
        refKind: "definition",
        accessMode: "definition",
        contextScopeId: structScopeId,
      });
      localScopes.push({
        scopeId: structScopeId,
        fileId,
        parentScopeId: `scope:file:${fileId}`,
        startLine: lineNo,
        endLine: structEnd,
        kind: "struct",
      });

      for (let fieldLine = lineNo + 1; fieldLine <= structEnd; fieldLine += 1) {
        const fieldText = stripLineComment(lines[fieldLine - 1] || "");
        const fieldMatch = /^\s*([A-Za-z_][A-Za-z0-9_<>\[\]]*)\s+([A-Za-z_][A-Za-z0-9_]*)\s*(?::[^;]+)?;/.exec(fieldText);
        if (!fieldMatch) continue;
        const fieldName = fieldMatch[2];
        const fieldCol = fieldText.indexOf(fieldName) + 1;
        const fieldId = `symv2:field:${fieldName}:${fileId}:${fieldLine}:${fieldCol}`;
        symbols.push({
          symbolId: fieldId,
          fileId,
          kind: "field",
          name: fieldName,
          range: makeRange(fieldLine, fieldCol, fieldLine, fieldCol + fieldName.length),
          detail: fieldMatch[1].trim(),
          scopeId: structScopeId,
          containerSymbolId: structId,
          overloadGroupId: null,
          signatureHash: null,
          stageMask: ["any"],
          sourceKind: "generated",
        });
        references.push({
          refId: `refv2:def:${fieldId}`,
          symbolId: fieldId,
          fileId,
          name: fieldName,
          range: makeRange(fieldLine, fieldCol, fieldLine, fieldCol + fieldName.length),
          refKind: "definition",
          accessMode: "definition",
          contextScopeId: structScopeId,
        });
      }
    }

    const localMatch = /^\s*([A-Za-z_][A-Za-z0-9_<>\[\]]*)\s+([A-Za-z_][A-Za-z0-9_]*)\s*(=.*)?;/.exec(line);
    if (localMatch && language === "hlsl") {
      const varName = localMatch[2];
      const col = line.indexOf(varName) + 1;
      const varId = `symv2:variable:${varName}:${fileId}:${lineNo}:${col}`;
      symbols.push({
        symbolId: varId,
        fileId,
        kind: "variable",
        name: varName,
        range: makeRange(lineNo, col, lineNo, col + varName.length),
        detail: localMatch[1].trim(),
        scopeId: `scope:file:${fileId}`,
        containerSymbolId: null,
        overloadGroupId: null,
        signatureHash: null,
        stageMask: ["any"],
        sourceKind: "generated",
      });
      references.push({
        refId: `refv2:def:${varId}`,
        symbolId: varId,
        fileId,
        name: varName,
        range: makeRange(lineNo, col, lineNo, col + varName.length),
        refKind: "definition",
        accessMode: "definition",
        contextScopeId: `scope:file:${fileId}`,
      });
    }
  }

  return { symbols, references, localScopes };
}

function normalizeV1Symbol(symbol) {
  return {
    symbolId: symbol.symbolId,
    fileId: symbol.fileId,
    kind: symbol.kind,
    name: symbol.name,
    range: symbol.range,
    detail: symbol.detail || "",
    signature: symbol.signature || "",
    hover: symbol.hover || "",
    scopeId: `scope:file:${symbol.fileId}`,
    containerSymbolId: null,
    overloadGroupId: symbol.kind === "function" ? `ovl:${symbol.fileId}:${symbol.name}` : null,
    signatureHash: symbol.signature ? hashString(symbol.signature) : null,
    stageMask: ["any"],
    sourceKind: symbol.fileId === "__builtin__" || symbol.builtin ? "builtin" : "user",
    builtin: !!symbol.builtin,
  };
}

function normalizeV1Reference(reference) {
  return {
    refId: reference.refId,
    symbolId: reference.symbolId,
    fileId: reference.fileId,
    name: reference.name,
    range: reference.range,
    refKind: reference.isDefinition ? "definition" : "read",
    accessMode: reference.isDefinition ? "definition" : "read",
    contextScopeId: `scope:file:${reference.fileId}`,
  };
}

function symbolSortStable(a, b) {
  return a.fileId.localeCompare(b.fileId, "en", { sensitivity: "base" })
    || (a.range?.start?.line || 0) - (b.range?.start?.line || 0)
    || (a.range?.start?.col || 0) - (b.range?.start?.col || 0)
    || (a.range?.end?.line || 0) - (b.range?.end?.line || 0)
    || (a.range?.end?.col || 0) - (b.range?.end?.col || 0)
    || String(a.kind || "").localeCompare(String(b.kind || ""), "en", { sensitivity: "base" })
    || String(a.name || "").localeCompare(String(b.name || ""), "en", { sensitivity: "base" })
    || String(a.symbolId || "").localeCompare(String(b.symbolId || ""), "en", { sensitivity: "base" });
}

function referenceSortStable(a, b) {
  return String(a.symbolId || "").localeCompare(String(b.symbolId || ""), "en", { sensitivity: "base" })
    || String(a.fileId || "").localeCompare(String(b.fileId || ""), "en", { sensitivity: "base" })
    || (a.range?.start?.line || 0) - (b.range?.start?.line || 0)
    || (a.range?.start?.col || 0) - (b.range?.start?.col || 0)
    || (a.range?.end?.line || 0) - (b.range?.end?.line || 0)
    || (a.range?.end?.col || 0) - (b.range?.end?.col || 0)
    || String(a.refKind || "").localeCompare(String(b.refKind || ""), "en", { sensitivity: "base" })
    || String(a.refId || "").localeCompare(String(b.refId || ""), "en", { sensitivity: "base" });
}

function estimateSymbolUnitBytes(symbol, references) {
  const symbolBytes = Buffer.byteLength(JSON.stringify(symbol), "utf8");
  let refsBytes = 0;
  for (const ref of references) {
    refsBytes += Buffer.byteLength(JSON.stringify(ref), "utf8");
  }
  // Keep actual chunk files near 1MB by compensating for JSON array/object envelope overhead.
  return Math.ceil((symbolBytes + refsBytes + Math.max(16, references.length * 2 + 8)) * 1.2);
}

function buildSymbolChunkPlan(versionDir, symbols, references, chunkTargetBytes) {
  // Stable chunk planning strategy:
  // 1) keep symbol/ref ordering deterministic for reproducible builds,
  // 2) pack primarily by file group to reduce git churn on small edits,
  // 3) split oversized single-file groups only when needed.
  const sortedSymbols = [...symbols].sort(symbolSortStable);
  const sortedReferences = [...references].sort(referenceSortStable);
  const symbolIdSet = new Set(sortedSymbols.map((symbol) => symbol.symbolId));

  const referencesBySymbolId = new Map();
  const orphanReferences = [];
  for (const ref of sortedReferences) {
    if (!symbolIdSet.has(ref.symbolId)) {
      orphanReferences.push(ref);
      continue;
    }
    const list = referencesBySymbolId.get(ref.symbolId) || [];
    list.push(ref);
    referencesBySymbolId.set(ref.symbolId, list);
  }

  const unitsByFileId = new Map();
  for (const symbol of sortedSymbols) {
    const refs = referencesBySymbolId.get(symbol.symbolId) || [];
    const list = unitsByFileId.get(symbol.fileId) || [];
    list.push({
      symbol,
      references: refs,
      byteSize: estimateSymbolUnitBytes(symbol, refs),
    });
    unitsByFileId.set(symbol.fileId, list);
  }

  const chunks = [];
  let currentUnits = [];
  let currentBytes = 0;

  const flush = () => {
    if (currentUnits.length === 0) return;
    chunks.push(currentUnits);
    currentUnits = [];
    currentBytes = 0;
  };

  const pushUnit = (unit) => {
    if (currentUnits.length > 0 && currentBytes + unit.byteSize > chunkTargetBytes) {
      flush();
    }
    currentUnits.push(unit);
    currentBytes += unit.byteSize;
  };

  const fileIds = [...unitsByFileId.keys()].sort((a, b) => a.localeCompare(b, "en", { sensitivity: "base" }));
  for (const fileId of fileIds) {
    const units = unitsByFileId.get(fileId) || [];
    const fileBytes = units.reduce((sum, unit) => sum + unit.byteSize, 0);
    if (fileBytes <= chunkTargetBytes) {
      if (currentUnits.length > 0 && currentBytes + fileBytes > chunkTargetBytes) {
        flush();
      }
      currentUnits.push(...units);
      currentBytes += fileBytes;
      continue;
    }

    // Large single file: split within file while preserving symbol order.
    if (currentUnits.length > 0) {
      flush();
    }
    for (const unit of units) {
      pushUnit(unit);
    }
    flush();
  }
  flush();

  if (chunks.length === 0) {
    chunks.push([]);
  }

  if (orphanReferences.length > 0) {
    const lastChunk = chunks[chunks.length - 1];
    lastChunk.push({
      symbol: null,
      references: orphanReferences,
      byteSize: orphanReferences.reduce((sum, ref) => sum + Buffer.byteLength(JSON.stringify(ref), "utf8"), 0),
    });
  }

  return chunks.map((units, index) => {
    const chunkSymbols = [];
    const chunkReferences = [];
    for (const unit of units) {
      if (unit.symbol) {
        chunkSymbols.push(unit.symbol);
      }
      if (unit.references.length > 0) {
        chunkReferences.push(...unit.references);
      }
    }
    const chunkKey = `symbol-${String(index).padStart(4, "0")}`;
    const pathRel = `/${toPosix(path.join("generated", versionDir, "viewer-v2", "symbols", `${chunkKey}.json`))}`;
    return {
      chunkKey,
      pathRel,
      symbols: chunkSymbols,
      references: chunkReferences,
    };
  });
}

async function clearV2SymbolArtifacts(v2SymbolsRoot) {
  let entries = [];
  try {
    entries = await fs.readdir(v2SymbolsRoot, { withFileTypes: true });
  } catch {
    return;
  }

  for (const entry of entries) {
    if (!entry.isFile()) continue;
    if (!/^symbol-(index|\d+)\.json$/i.test(entry.name) && entry.name !== "symbol-table.json") {
      continue;
    }
    // Remove stale chunks/index from previous runs before writing a fresh plan.
    // eslint-disable-next-line no-await-in-loop
    await fs.unlink(path.join(v2SymbolsRoot, entry.name));
  }
}

async function listVersionDirs(generatedRoot, requestedVersionDir) {
  if (requestedVersionDir) return [requestedVersionDir];
  let entries = [];
  try {
    entries = await fs.readdir(generatedRoot, { withFileTypes: true });
  } catch {
    return [];
  }
  const out = [];
  for (const entry of entries) {
    if (!entry.isDirectory()) continue;
    if (!/^urp-[^/]+$/i.test(entry.name)) continue;
    const v1ManifestPath = path.join(generatedRoot, entry.name, "viewer", "manifest.json");
    // eslint-disable-next-line no-await-in-loop
    if (await exists(v1ManifestPath)) {
      out.push(entry.name);
    }
  }
  return out.sort((a, b) => a.localeCompare(b, "en", { numeric: true, sensitivity: "base" }));
}

async function loadAllV1Symbols(viewerV1Root, manifest) {
  const symbolIndexPath = manifest.symbolIndexPath
    ? path.join(viewerV1Root, path.basename(path.dirname(manifest.symbolIndexPath)), path.basename(manifest.symbolIndexPath))
    : path.join(viewerV1Root, "symbols", "symbol-index.json");
  let chunkEntries = [];
  if (await exists(symbolIndexPath)) {
    const index = JSON.parse(await fs.readFile(symbolIndexPath, "utf8"));
    chunkEntries = Array.isArray(index.chunks) ? index.chunks : [];
  } else {
    chunkEntries = manifest.symbolChunks || [];
  }

  const symbols = [];
  const references = [];
  for (const entry of chunkEntries) {
    const rel = String(entry.path || "").replace(/^\/+/, "");
    const chunkPath = path.join(path.resolve(viewerV1Root, "..", "..", ".."), rel);
    if (!(await exists(chunkPath))) continue;
    // eslint-disable-next-line no-await-in-loop
    const chunk = JSON.parse(await fs.readFile(chunkPath, "utf8"));
    if (Array.isArray(chunk.symbols)) symbols.push(...chunk.symbols);
    if (Array.isArray(chunk.references)) references.push(...chunk.references);
  }
  return { symbols, references };
}

async function generateVersion({ repoRoot, unityProjectRoot, generatedRoot, versionDir }) {
  const viewerV1Root = path.join(generatedRoot, versionDir, "viewer");
  const v1ManifestPath = path.join(viewerV1Root, "manifest.json");
  if (!(await exists(v1ManifestPath))) {
    return { ok: false, reason: "missing v1 manifest" };
  }

  const v1Manifest = JSON.parse(await fs.readFile(v1ManifestPath, "utf8"));
  const v2Root = path.join(generatedRoot, versionDir, "viewer-v2");
  const v2FilesRoot = path.join(v2Root, "files");
  const v2SymbolsRoot = path.join(v2Root, "symbols");
  await fs.mkdir(v2FilesRoot, { recursive: true });
  await fs.mkdir(v2SymbolsRoot, { recursive: true });

  const catalogPath = await collectUnityLanguageCatalog({
    repoRoot,
    unityProjectRoot,
    versionDir,
  });
  const catalogRel = `/${toPosix(path.relative(path.join(repoRoot, "book", "public"), catalogPath))}`;

  const loaded = await loadAllV1Symbols(viewerV1Root, v1Manifest);
  const normalizedSymbols = loaded.symbols.map(normalizeV1Symbol);
  const normalizedReferences = loaded.references.map(normalizeV1Reference);
  const symbolsById = new Map(normalizedSymbols.map((symbol) => [symbol.symbolId, symbol]));
  const allLocalScopesByFileId = new Map();

  const fileEntries = [];
  for (const file of v1Manifest.files || []) {
    const v1FilePath = path.join(viewerV1Root, "files", `${file.fileKey}.json`);
    if (!(await exists(v1FilePath))) continue;
    // eslint-disable-next-line no-await-in-loop
    const filePayload = JSON.parse(await fs.readFile(v1FilePath, "utf8"));
    const source = String(filePayload.source || "");
    const lines = source.replace(/\r\n/g, "\n").split("\n");
    const embeddedBlocks = Array.isArray(filePayload.embeddedBlocks) && filePayload.embeddedBlocks.length > 0
      ? filePayload.embeddedBlocks.map((block) => ({
        blockId: block.blockId,
        kind: "embedded-hlsl",
        hostStartLine: block.hostRange?.start?.line || block.contentStartLine || 1,
        hostEndLine: block.hostRange?.end?.line || block.contentEndLine || lines.length,
        contentStartLine: block.contentStartLine || 1,
        contentEndLine: block.contentEndLine || lines.length,
        startKeyword: block.startKeyword || "HLSLPROGRAM",
        endKeyword: block.endKeyword || "ENDHLSL",
      }))
      : parseEmbeddedBlocksFromSource(lines, file.fileId);
    const sourceMap = embeddedBlocks.map((block) => ({
      blockId: block.blockId,
      embeddedStartLine: block.contentStartLine,
      hostStartLine: block.contentStartLine,
    }));
    const tokenContexts =
      file.language === "shaderlab"
        ? [
          { startLine: 1, endLine: lines.length, languageContext: "shaderlab", blockId: null },
          ...embeddedBlocks.map((block) => ({
            startLine: block.contentStartLine,
            endLine: block.contentEndLine,
            languageContext: "embedded-hlsl",
            blockId: block.blockId,
          })),
        ]
        : [{ startLine: 1, endLine: lines.length, languageContext: "hlsl", blockId: null }];

    const supplemental = parseSupplementalSymbols({
      fileId: file.fileId,
      source,
      language: file.language,
    });
    for (const symbol of supplemental.symbols) {
      if (!symbolsById.has(symbol.symbolId)) {
        symbolsById.set(symbol.symbolId, symbol);
        normalizedSymbols.push(symbol);
      }
    }
    normalizedReferences.push(...supplemental.references);
    allLocalScopesByFileId.set(file.fileId, supplemental.localScopes);

    const fileSymbolIds = normalizedSymbols
      .filter((symbol) => symbol.fileId === file.fileId)
      .map((symbol) => symbol.symbolId);

    const v2FilePayload = {
      schemaVersion: SCHEMA_VERSION,
      generatedAt: new Date().toISOString(),
      versionDir,
      fileId: file.fileId,
      fileKey: file.fileKey,
      routePath: file.routePath,
      language: file.language,
      lineCount: file.lineCount,
      source,
      blockMap: embeddedBlocks,
      sourceMap,
      localScopes: allLocalScopesByFileId.get(file.fileId) || [],
      tokenContexts,
      symbolIds: fileSymbolIds,
    };
    const v2FilePath = path.join(v2FilesRoot, `${file.fileKey}.json`);
    // eslint-disable-next-line no-await-in-loop
    await fs.writeFile(v2FilePath, `${JSON.stringify(v2FilePayload, null, 2)}\n`, "utf8");

    fileEntries.push({
      fileId: file.fileId,
      fileKey: file.fileKey,
      routePath: file.routePath,
      language: file.language,
      lineCount: file.lineCount,
      symbolCount: fileSymbolIds.length,
      outlineCount: Array.isArray(filePayload.outline) ? filePayload.outline.length : 0,
      includesCount: Array.isArray(filePayload.includes) ? filePayload.includes.length : 0,
      filePath: `/${toPosix(path.join("generated", versionDir, "viewer-v2", "files", `${file.fileKey}.json`))}`,
    });
  }

  normalizedSymbols.sort(symbolSortStable);
  normalizedReferences.sort(referenceSortStable);

  await clearV2SymbolArtifacts(v2SymbolsRoot);

  const generatedAt = new Date().toISOString();
  const buildVersion = buildLocalBuildVersion();
  const chunkPlan = buildSymbolChunkPlan(versionDir, normalizedSymbols, normalizedReferences, SYMBOL_CHUNK_TARGET_BYTES);
  const chunkEntries = [];
  for (const chunk of chunkPlan) {
    const chunkPayload = {
      schemaVersion: SCHEMA_VERSION,
      generatedAt,
      versionDir,
      buildVersion,
      kind: "shader-viewer-symbol-chunk-v2",
      chunkKey: chunk.chunkKey,
      symbolCount: chunk.symbols.length,
      referenceCount: chunk.references.length,
      symbols: chunk.symbols,
      references: chunk.references,
    };
    const chunkPath = path.join(v2SymbolsRoot, `${chunk.chunkKey}.json`);
    const serialized = `${JSON.stringify(chunkPayload, null, 2)}\n`;
    // eslint-disable-next-line no-await-in-loop
    await fs.writeFile(chunkPath, serialized, "utf8");
    chunkEntries.push({
      chunkKey: chunk.chunkKey,
      path: chunk.pathRel,
      symbolCount: chunk.symbols.length,
      referenceCount: chunk.references.length,
      byteSize: Buffer.byteLength(serialized, "utf8"),
    });
  }

  const symbolIndex = {
    schemaVersion: SCHEMA_VERSION,
    generatedAt,
    versionDir,
    buildVersion,
    kind: "shader-viewer-symbol-index-v2",
    symbolCount: normalizedSymbols.length,
    referenceCount: normalizedReferences.length,
    chunkTargetBytes: SYMBOL_CHUNK_TARGET_BYTES,
    chunks: chunkEntries,
  };
  const symbolIndexPath = path.join(v2SymbolsRoot, "symbol-index.json");
  await fs.writeFile(symbolIndexPath, `${JSON.stringify(symbolIndex, null, 2)}\n`, "utf8");
  const symbolIndexRel = `/${toPosix(path.join("generated", versionDir, "viewer-v2", "symbols", "symbol-index.json"))}`;

  const manifestV2 = {
    schemaVersion: SCHEMA_VERSION,
    generatedAt: new Date().toISOString(),
    versionDir,
    kind: "shader-viewer-index-v2",
    files: fileEntries,
    includeGraph: Array.isArray(v1Manifest.includeGraph) ? v1Manifest.includeGraph : [],
    languageCatalogPath: catalogRel,
    symbolIndexPath: symbolIndexRel,
    initialFileId: fileEntries[0]?.fileId || null,
  };

  const manifestPath = path.join(v2Root, "manifest.json");
  await fs.writeFile(manifestPath, `${JSON.stringify(manifestV2, null, 2)}\n`, "utf8");
  return {
    ok: true,
    manifestPath,
    files: fileEntries.length,
    symbols: normalizedSymbols.length,
    references: normalizedReferences.length,
    chunks: chunkEntries.length,
  };
}

async function main() {
  const args = parseCliArgs(process.argv.slice(2));
  const scriptDir = path.dirname(fileURLToPath(import.meta.url));
  const repoRoot = path.resolve(scriptDir, "..");
  const unityProjectRoot = path.resolve(args.unityProjectRoot);
  const generatedRoot = path.join(repoRoot, "book", "public", "generated");
  const versionDirs = await listVersionDirs(generatedRoot, args.versionDir);
  if (versionDirs.length === 0) {
    process.stdout.write("[generate-shader-viewer-index-v2] skip: no version dirs\n");
    return;
  }

  for (const versionDir of versionDirs) {
    // eslint-disable-next-line no-await-in-loop
    const result = await generateVersion({
      repoRoot,
      unityProjectRoot,
      generatedRoot,
      versionDir,
    });
    if (!result.ok) {
      process.stdout.write(`[generate-shader-viewer-index-v2] skip ${versionDir}: ${result.reason}\n`);
      continue;
    }
    process.stdout.write(
      `[generate-shader-viewer-index-v2] wrote ${toPosix(path.relative(repoRoot, result.manifestPath))} `
      + `(files=${result.files}, symbols=${result.symbols}, refs=${result.references}, chunks=${result.chunks})\n`,
    );
  }
}

main().catch((error) => {
  process.stderr.write(`[generate-shader-viewer-index-v2] error: ${String(error?.stack ?? error)}\n`);
  process.exitCode = 1;
});
