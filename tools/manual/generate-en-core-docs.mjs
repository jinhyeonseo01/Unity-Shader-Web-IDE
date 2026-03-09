import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import matter from "gray-matter";

const TRANSLATE_ENDPOINT = "https://translate.googleapis.com/translate_a/single";
const USER_AGENT =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36";
const FETCH_TIMEOUT_MS = 25_000;

const BOOK_ROOT = path.join(process.cwd(), "book");
const EN_OVERRIDE_ROOT = path.join(BOOK_ROOT, "i18n", "en");

const args = new Set(process.argv.slice(2));
const FORCE = args.has("--force");
const DRY_RUN = args.has("--dry-run");

const translateCache = new Map();

function listTargets() {
  const entries = fs.readdirSync(BOOK_ROOT, { withFileTypes: true });
  const targets = [];

  for (const entry of entries) {
    if (!entry.isFile()) continue;
    if (!entry.name.toLowerCase().endsWith(".md")) continue;

    if (entry.name === "index.md") {
      targets.push("index.md");
      continue;
    }

    const match = entry.name.match(/^(\d{2})-.*\.md$/);
    if (!match) continue;
    const chapter = Number(match[1]);
    if (Number.isNaN(chapter) || chapter < 0 || chapter > 22) continue;
    targets.push(entry.name);
  }

  targets.sort((a, b) => a.localeCompare(b, "en", { numeric: true, sensitivity: "base" }));
  return targets;
}

function shortHash(input) {
  return crypto.createHash("md5").update(input).digest("hex").slice(0, 8);
}

function splitByLength(text, maxLength) {
  if (text.length <= maxLength) {
    return [text];
  }
  const parts = [];
  let current = "";
  const blocks = text.split(/(\n\n+)/);
  for (const block of blocks) {
    if (current.length + block.length > maxLength && current) {
      parts.push(current);
      current = block;
    } else {
      current += block;
    }
  }
  if (current) {
    parts.push(current);
  }
  return parts;
}

function protectTokens(input) {
  let text = input;
  const tokens = [];

  const patterns = [
    /```[\s\S]*?```/g, // fenced snippets accidentally found inside chunk
    /`[^`\n]+`/g, // inline code
    /!\[[^\]]*]\([^)]+\)/g, // markdown images
    /\[[^\]]+]\([^)]+\)/g, // markdown links
    /^\s*\[[^\]]+\]:\s+\S+.*$/gm, // reference-style links
    /https?:\/\/[^\s)\]]+/g, // plain urls
    /<img\b[^>]*>/gi, // html img tags
    /<[^>\n]+>/g, // html tags
  ];

  for (const pattern of patterns) {
    text = text.replace(pattern, (match) => {
      const token = `@@TOK_${tokens.length}_${shortHash(match)}@@`;
      tokens.push({ token, value: match });
      return token;
    });
  }

  return { text, tokens };
}

function restoreTokens(input, tokens) {
  let text = input;
  for (const { token, value } of tokens) {
    text = text.split(token).join(value);
  }
  return text;
}

async function fetchTextOrJson(url, options = {}) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  try {
    const response = await fetch(url, {
      ...options,
      redirect: "follow",
      signal: controller.signal,
    });
    const contentType = (response.headers.get("content-type") || "").toLowerCase();
    let body;
    if (contentType.includes("application/json")) {
      body = await response.json();
    } else {
      body = await response.text();
      if ((body || "").trim().startsWith("[") || (body || "").trim().startsWith("{")) {
        try {
          body = JSON.parse(body);
        } catch {
          // keep as text
        }
      }
    }
    return { ok: response.ok, status: response.status, body };
  } finally {
    clearTimeout(timeout);
  }
}

async function translateText(text) {
  const key = text;
  if (translateCache.has(key)) {
    return translateCache.get(key);
  }

  const url = new URL(TRANSLATE_ENDPOINT);
  url.searchParams.set("client", "gtx");
  url.searchParams.set("sl", "auto");
  url.searchParams.set("tl", "en");
  url.searchParams.set("dt", "t");
  url.searchParams.set("q", text);

  const response = await fetchTextOrJson(url.toString(), {
    headers: {
      "User-Agent": USER_AGENT,
      Accept: "application/json,text/plain,*/*",
    },
  });

  if (!response.ok || !Array.isArray(response.body)) {
    translateCache.set(key, text);
    return text;
  }

  const body = response.body;
  const translated = Array.isArray(body[0])
    ? body[0].map((part) => (Array.isArray(part) ? part[0] : "")).join("")
    : text;

  const finalText = translated || text;
  translateCache.set(key, finalText);
  return finalText;
}

async function translateTextPreservingTokens(input) {
  const protectedState = protectTokens(input);
  const translated = await translateText(protectedState.text);
  return restoreTokens(translated, protectedState.tokens);
}

async function translateMarkdownChunk(chunk) {
  const paragraphs = splitByLength(chunk, 2800);
  const translatedParts = [];
  for (const part of paragraphs) {
    if (!part.trim()) {
      translatedParts.push(part);
      continue;
    }
    const translated = await translateTextPreservingTokens(part);
    translatedParts.push(translated);
  }
  return translatedParts.join("");
}

async function translateMarkdown(markdown) {
  const lines = markdown.replace(/\r/g, "").split("\n");
  const output = [];
  const normalBuffer = [];
  let inFence = false;

  async function flushNormal() {
    if (normalBuffer.length === 0) return;
    const chunk = normalBuffer.join("\n");
    normalBuffer.length = 0;
    const translated = await translateMarkdownChunk(chunk);
    output.push(translated);
  }

  for (const line of lines) {
    if (/^\s*```/.test(line) || /^\s*~~~/.test(line)) {
      await flushNormal();
      inFence = !inFence;
      output.push(line);
      continue;
    }

    if (inFence) {
      output.push(line);
      continue;
    }

    normalBuffer.push(line);
  }

  await flushNormal();
  return output.join("\n");
}

function yamlLine(key, value) {
  if (typeof value !== "string" || !value.trim()) return "";
  return `${key}: ${JSON.stringify(value.trim())}`;
}

function composeOverrideMarkdown({ title, description, body }) {
  const fm = [];
  fm.push("---");
  const titleLine = yamlLine("title", title);
  const descLine = yamlLine("description", description);
  if (titleLine) fm.push(titleLine);
  if (descLine) fm.push(descLine);
  fm.push("---");
  fm.push("");
  fm.push(String(body || "").replace(/\s+$/g, ""));
  fm.push("");
  return fm.join("\n");
}

async function processOne(relativePath) {
  const srcPath = path.join(BOOK_ROOT, ...relativePath.split("/"));
  const dstPath = path.join(EN_OVERRIDE_ROOT, ...relativePath.split("/"));

  if (!FORCE && fs.existsSync(dstPath)) {
    console.log(`[en-docs] skip (exists): ${relativePath}`);
    return;
  }

  const raw = fs.readFileSync(srcPath, "utf8");
  const parsed = matter(raw);
  const srcTitle = typeof parsed.data?.title === "string" ? parsed.data.title : "";
  const srcDescription = typeof parsed.data?.description === "string" ? parsed.data.description : "";

  const translatedTitle = srcTitle ? await translateTextPreservingTokens(srcTitle) : "";
  const translatedDescription = srcDescription
    ? await translateTextPreservingTokens(srcDescription)
    : "";
  const translatedBody = await translateMarkdown(String(parsed.content || ""));

  const output = composeOverrideMarkdown({
    title: translatedTitle || srcTitle,
    description: translatedDescription || srcDescription,
    body: translatedBody,
  });

  if (DRY_RUN) {
    console.log(`[en-docs] dry-run: ${relativePath} -> ${path.relative(process.cwd(), dstPath)}`);
    return;
  }

  fs.mkdirSync(path.dirname(dstPath), { recursive: true });
  fs.writeFileSync(dstPath, output, "utf8");
  console.log(`[en-docs] wrote: ${relativePath}`);
}

async function main() {
  const targets = listTargets();
  if (targets.length === 0) {
    console.error("[en-docs] no targets found");
    process.exitCode = 1;
    return;
  }

  console.log(`[en-docs] targets: ${targets.length}`);
  for (const relativePath of targets) {
    await processOne(relativePath);
  }
}

main().catch((error) => {
  console.error("[en-docs] failed", error);
  process.exitCode = 1;
});
