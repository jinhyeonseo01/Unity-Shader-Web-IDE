import fs from "node:fs/promises";
import path from "node:path";

const SOURCE_EXTENSIONS = new Set([".hlsl", ".hlsli", ".cginc", ".shader", ".compute"]);
const FUNCTION_QUALIFIERS = new Set([
  "inline",
  "static",
  "const",
  "UNITY_INLINE",
  "UNITY_FORCEINLINE",
  "UNITY_NOINLINE",
  "UNITY_FLATTEN",
  "UNITY_BRANCH",
]);
const FLOW_KEYWORDS = /^(if|for|while|switch|case|return|catch|foreach)\b/;

export function collapseWhitespace(value) {
  return String(value || "").replace(/\s+/g, " ").trim();
}

export function stripLineComment(line) {
  const text = String(line || "");
  const idx = text.indexOf("//");
  return idx >= 0 ? text.slice(0, idx) : text;
}

async function walkFiles(rootPath, result) {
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
      await walkFiles(absolute, result);
      continue;
    }
    if (!entry.isFile()) {
      continue;
    }
    if (SOURCE_EXTENSIONS.has(path.extname(entry.name).toLowerCase())) {
      result.push(absolute);
    }
  }
}

export async function getHlslFiles(roots) {
  const files = [];
  for (const root of roots || []) {
    if (!root) {
      continue;
    }
    // eslint-disable-next-line no-await-in-loop
    await walkFiles(root, files);
  }
  return files;
}

export function getParseLineMask(lines, extension) {
  const mask = new Array(lines.length).fill(false);
  if (String(extension || "").toLowerCase() !== ".shader") {
    return mask.fill(true);
  }

  let inEmbeddedCode = false;
  for (let i = 0; i < lines.length; i += 1) {
    const token = stripLineComment(lines[i]).trim().toUpperCase();
    if (token === "HLSLPROGRAM" || token === "CGPROGRAM" || token === "HLSLINCLUDE" || token === "CGINCLUDE") {
      inEmbeddedCode = true;
      mask[i] = true;
      continue;
    }
    if (token === "ENDHLSL" || token === "ENDCG") {
      mask[i] = true;
      inEmbeddedCode = false;
      continue;
    }
    mask[i] = inEmbeddedCode;
  }

  return mask;
}

export function tryParseFunctionDefinitionAt(lines, startIndex) {
  const line = lines[startIndex] ?? "";
  const trim = line.trim();
  if (!trim || /^(#|\/\/)/.test(trim)) {
    return null;
  }
  if (FLOW_KEYWORDS.test(trim)) {
    return null;
  }

  const parenPos = line.indexOf("(");
  if (parenPos < 0) {
    return null;
  }

  const left = line.slice(0, parenPos).trim();
  if (!left || /[=\.]/.test(left)) {
    return null;
  }

  const tokens = left.split(/\s+/).filter(Boolean);
  if (tokens.length < 2) {
    return null;
  }

  const name = tokens[tokens.length - 1];
  if (/[^A-Za-z0-9_]/.test(name)) {
    return null;
  }

  let returnTokens = tokens.slice(0, -1);
  while (returnTokens.length > 1 && FUNCTION_QUALIFIERS.has(returnTokens[0])) {
    returnTokens = returnTokens.slice(1);
  }
  const returnType = collapseWhitespace(returnTokens.join(" "));

  const signatureLines = [];
  let parenDepth = 0;
  let endIndex = null;
  for (let i = startIndex; i < lines.length; i += 1) {
    const lineText = lines[i] ?? "";
    signatureLines.push(lineText);
    parenDepth += (lineText.match(/\(/g) || []).length;
    parenDepth -= (lineText.match(/\)/g) || []).length;
    if (parenDepth <= 0) {
      endIndex = i;
      break;
    }
  }
  if (endIndex === null) {
    return null;
  }

  const tailLine = lines[endIndex] ?? "";
  const closeIdx = tailLine.lastIndexOf(")");
  const after = closeIdx >= 0 ? tailLine.slice(closeIdx + 1) : "";
  if (after.includes(";") && !after.includes("{")) {
    return null;
  }

  let hasOpenBrace = after.includes("{");
  if (!hasOpenBrace) {
    for (let i = endIndex + 1; i < lines.length; i += 1) {
      const next = (lines[i] ?? "").trim();
      if (!next || /^\/\//.test(next)) {
        continue;
      }
      if (/^\{/.test(next)) {
        hasOpenBrace = true;
      }
      break;
    }
  }
  if (!hasOpenBrace) {
    return null;
  }

  const signature = collapseWhitespace(signatureLines.join(" "));
  const firstParen = signature.indexOf("(");
  const lastParen = signature.lastIndexOf(")");
  const params =
    firstParen >= 0 && lastParen > firstParen
      ? signature.slice(firstParen + 1, lastParen).trim()
      : "";

  return {
    name,
    returnType,
    params,
    signature,
    startIndex,
    endIndex,
  };
}

