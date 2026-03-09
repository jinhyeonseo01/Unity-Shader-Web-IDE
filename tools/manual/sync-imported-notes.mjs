#!/usr/bin/env node

import fs from "node:fs/promises";
import path from "node:path";
import process from "node:process";
import crypto from "node:crypto";

const ROOT = process.cwd();
const NOTES_DIR = path.join(
  ROOT,
  "book",
  "imported",
  "game-develop-study",
  "toon-shader-links",
);
const PUBLIC_IMAGE_ROOT = path.join(
  ROOT,
  "book",
  "public",
  "imported",
  "toon-shader-links",
);

const USER_AGENT = "unity6-shader-study-site-imported-notes-sync/1.0";
const TRANSLATE_ENDPOINT = "https://translate.googleapis.com/translate_a/single";
const DEFAULT_MAX_IMAGES = 32;
const FETCH_TIMEOUT_MS = 60_000;

const translateCache = new Map();

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const files = await collectNoteFiles(args.only);
  if (!files.length) {
    console.log("No note files matched.");
    return;
  }

  console.log(`Found ${files.length} files.`);
  await fs.mkdir(PUBLIC_IMAGE_ROOT, { recursive: true });

  let success = 0;
  let failed = 0;

  for (const filePath of files) {
    try {
      const result = await processNoteFile(filePath, args.maxImages);
      success += 1;
      console.log(
        `OK  ${path.basename(filePath)} | ${result.extractionKind} | images=${result.downloadedImages}`,
      );
    } catch (error) {
      failed += 1;
      console.error(`ERR ${path.basename(filePath)} | ${String(error)}`);
    }
  }

  console.log(`Done. success=${success}, failed=${failed}`);
}

function parseArgs(argv) {
  let only = null;
  let maxImages = DEFAULT_MAX_IMAGES;
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--only" && argv[i + 1]) {
      only = new Set(
        argv[i + 1]
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
      );
      i += 1;
      continue;
    }
    if (arg === "--max-images" && argv[i + 1]) {
      maxImages = Number(argv[i + 1]) || DEFAULT_MAX_IMAGES;
      i += 1;
      continue;
    }
  }
  return { only, maxImages };
}

async function collectNoteFiles(onlySet) {
  const entries = await fs.readdir(NOTES_DIR, { withFileTypes: true });
  const files = entries
    .filter((entry) => entry.isFile())
    .map((entry) => entry.name)
    .filter((name) => name.toLowerCase().endsWith(".md"))
    .filter((name) => name.toLowerCase() !== "index.md")
    .filter((name) => !onlySet || onlySet.has(name))
    .sort((a, b) => a.localeCompare(b, "ko"));

  return files.map((name) => path.join(NOTES_DIR, name));
}

async function processNoteFile(filePath, maxImages) {
  const raw = await fs.readFile(filePath, "utf8");
  const meta = parseStubMeta(raw, filePath);
  if (!meta.sourceUrl) {
    throw new Error("Missing source URL line (자료 링크: ...)");
  }

  const extraction = await extractSource(meta.sourceUrl);
  let translatedBody = "";
  let downloadedImages = 0;
  const warnings = [];

  if (!extraction.markdown || extraction.markdown.trim().length < 40) {
    warnings.push(extraction.warning || "자동 본문 추출 실패");
    translatedBody = [
      "원문 자동 추출이 차단되어 본문 번역을 생성하지 못했습니다.",
      "",
      `원문 링크: ${meta.sourceUrl}`,
    ].join("\n");
  } else {
    let normalized = cleanupExtractedMarkdown(extraction.markdown, meta.sourceUrl);
    const slug = toAsciiSlug(path.basename(filePath, ".md"));
    const localizeResult = await localizeImages({
      markdown: normalized,
      sourceUrl: meta.sourceUrl,
      assetBaseUrl: extraction.assetBaseUrl,
      slug,
      maxImages,
    });
    normalized = localizeResult.markdown;
    downloadedImages = localizeResult.downloadedImages;
    warnings.push(...localizeResult.warnings);
    translatedBody = await translateMarkdown(normalized);
  }

  if (extraction.warning) {
    warnings.push(extraction.warning);
  }

  const output = composeNoteMarkdown(meta, translatedBody, uniqueStrings(warnings));
  await fs.writeFile(filePath, output, "utf8");

  return {
    extractionKind: extraction.kind,
    downloadedImages,
  };
}

function parseStubMeta(raw, filePath) {
  const headingMatch = raw.match(/^#\s+(.+)$/m);
  const summaryMatch = raw.match(/^간단 요약:\s*(.+)$/m);
  const sourceMatch = raw.match(/^자료 링크:\s*(\S+)$/m);
  const tagsMatch = raw.match(/^태그:\s*(.+)$/m);

  return {
    title: headingMatch?.[1]?.trim() || path.basename(filePath, ".md"),
    summary: summaryMatch?.[1]?.trim() || "",
    sourceUrl: sourceMatch?.[1]?.trim() || "",
    tags: tagsMatch?.[1]?.trim() || "",
  };
}

function composeNoteMarkdown(meta, translatedBody, warnings) {
  const lines = [];
  lines.push(`# ${meta.title}`);
  lines.push("");
  if (meta.summary) {
    lines.push(`간단 요약: ${meta.summary}`);
  }
  lines.push(`자료 링크: ${meta.sourceUrl}`);
  if (meta.tags) {
    lines.push(`태그: ${meta.tags}`);
  }
  lines.push("");
  lines.push("## 번역 본문");
  lines.push("");
  lines.push(translatedBody.trim());
  if (warnings.length > 0) {
    lines.push("");
    lines.push("## 수집 메모");
    lines.push("");
    for (const warning of warnings) {
      lines.push(`- ${warning}`);
    }
  }
  lines.push("");
  return lines.join("\n");
}

async function extractSource(url) {
  if (isYouTubeUrl(url)) {
    const youtube = await extractYouTubeTranscript(url);
    if (youtube) {
      return youtube;
    }
  }

  if (isUnityAssetStoreUrl(url)) {
    const assetMeta = await extractHtmlMetaSummary(url);
    if (assetMeta) {
      return assetMeta;
    }
  }

  if (isGithubRepoUrl(url)) {
    const github = await extractGithubReadme(url);
    if (github) {
      return github;
    }
  }

  if (isGoogleDocUrl(url)) {
    const gdoc = await extractGoogleDocText(url);
    if (gdoc) {
      return gdoc;
    }
  }

  const jina = await extractViaJina(url);
  if (jina.markdown && jina.markdown.trim().length > 0) {
    return jina;
  }

  return {
    kind: "none",
    markdown: "",
    assetBaseUrl: url,
    warning: jina.warning || "본문을 추출하지 못했습니다.",
  };
}

function isGithubRepoUrl(url) {
  return /^https?:\/\/github\.com\/[^/]+\/[^/]+\/?$/i.test(url);
}

function isGoogleDocUrl(url) {
  return /^https?:\/\/docs\.google\.com\/document\/d\/[^/]+/i.test(url);
}

function isYouTubeUrl(url) {
  return /^https?:\/\/(www\.)?(youtube\.com\/watch|youtu\.be\/)/i.test(url);
}

function isUnityAssetStoreUrl(url) {
  return /^https?:\/\/assetstore\.unity\.com\//i.test(url);
}

async function extractGithubReadme(url) {
  const repoMatch = url.match(/^https?:\/\/github\.com\/([^/]+)\/([^/]+)\/?$/i);
  if (!repoMatch) {
    return null;
  }

  const owner = repoMatch[1];
  const repo = repoMatch[2];
  const apiUrl = `https://api.github.com/repos/${owner}/${repo}/readme`;
  const response = await fetchTextOrJson(apiUrl, {
    headers: {
      "User-Agent": USER_AGENT,
      Accept: "application/vnd.github+json",
    },
  });

  if (!response.ok || typeof response.body !== "object" || response.body === null) {
    return null;
  }

  const json = response.body;
  if (!json.content || json.encoding !== "base64") {
    return null;
  }

  const markdown = Buffer.from(json.content, "base64").toString("utf8");
  const assetBaseUrl =
    typeof json.download_url === "string" && json.download_url
      ? json.download_url
      : url;

  return {
    kind: "github-readme",
    markdown,
    assetBaseUrl,
    warning: "",
  };
}

async function extractGoogleDocText(url) {
  const match = url.match(/^https?:\/\/docs\.google\.com\/document\/d\/([^/]+)/i);
  if (!match) {
    return null;
  }
  const docId = match[1];
  const exportUrl = `https://docs.google.com/document/d/${docId}/export?format=txt`;
  const response = await fetchTextOrJson(exportUrl, {
    headers: {
      "User-Agent": USER_AGENT,
      Accept: "text/plain,*/*",
    },
  });
  if (!response.ok || typeof response.body !== "string") {
    return null;
  }
  const markdown = plainTextToMarkdown(response.body);
  return {
    kind: "google-doc-text",
    markdown,
    assetBaseUrl: url,
    warning: "",
  };
}

async function extractHtmlMetaSummary(url) {
  const response = await fetchTextOrJson(url, {
    headers: {
      "User-Agent": USER_AGENT,
      Accept: "text/html,*/*",
    },
  });
  if (!response.ok || typeof response.body !== "string") {
    return null;
  }
  const html = response.body;
  const title =
    pickMeta(html, "property", "og:title") ||
    pickMeta(html, "name", "title") ||
    pickTitleTag(html) ||
    "Untitled";
  const description =
    pickMeta(html, "property", "og:description") ||
    pickMeta(html, "name", "description") ||
    "";
  const image = pickMeta(html, "property", "og:image") || "";

  const lines = [];
  lines.push(`# ${title}`);
  lines.push("");
  if (description) {
    lines.push(description);
    lines.push("");
  }
  if (image) {
    lines.push(`![대표 이미지](${image})`);
    lines.push("");
  }
  lines.push(`원문 링크: ${url}`);

  return {
    kind: "html-meta",
    markdown: lines.join("\n"),
    assetBaseUrl: url,
    warning: "",
  };
}

function pickMeta(html, attrName, attrValue) {
  const pattern = new RegExp(
    `<meta[^>]*${attrName}=["']${escapeRegExp(attrValue)}["'][^>]*content=["']([^"']+)["'][^>]*>`,
    "i",
  );
  return html.match(pattern)?.[1] || "";
}

function pickTitleTag(html) {
  return html.match(/<title>([^<]+)<\/title>/i)?.[1]?.trim() || "";
}

async function extractYouTubeTranscript(url) {
  const videoId = extractYouTubeVideoId(url);
  if (!videoId) {
    return null;
  }

  const watchUrl = `https://www.youtube.com/watch?v=${videoId}`;
  const watchRes = await fetchTextOrJson(watchUrl, {
    headers: {
      "User-Agent": USER_AGENT,
      Accept: "text/html,*/*",
    },
  });
  if (!watchRes.ok || typeof watchRes.body !== "string") {
    return null;
  }

  const html = watchRes.body;
  const player = extractInitialPlayerResponse(html);
  if (!player || typeof player !== "object") {
    return null;
  }

  const videoDetails = player.videoDetails || {};
  const title = videoDetails.title || `YouTube Video (${videoId})`;
  const author = videoDetails.author || "";
  const description = videoDetails.shortDescription || "";
  const thumbnailUrl = pickBestYouTubeThumbnail(videoDetails);
  const tracks =
    player?.captions?.playerCaptionsTracklistRenderer?.captionTracks || [];

  let transcriptLines = [];
  let transcriptLang = "";
  if (Array.isArray(tracks) && tracks.length > 0) {
    const chosen =
      tracks.find((track) => track?.languageCode === "en") ||
      tracks.find((track) => typeof track?.languageCode === "string" && track.languageCode.startsWith("en")) ||
      tracks.find((track) => track?.languageCode === "ko") ||
      tracks[0];
    if (chosen?.baseUrl) {
      transcriptLang = chosen.languageCode || "";
      const transcriptUrl = normalizeYouTubeTrackUrl(chosen.baseUrl);
      const transcript = await fetchTextOrJson(transcriptUrl, {
        headers: {
          "User-Agent": USER_AGENT,
          Accept: "application/xml,text/xml,*/*",
        },
      });
      if (transcript.ok && typeof transcript.body === "string") {
        transcriptLines = parseYouTubeTranscriptXml(transcript.body);
      }
    }
  }

  const lines = [];
  lines.push(`# ${title}`);
  lines.push("");
  lines.push(`- 영상 링크: ${watchUrl}`);
  if (author) {
    lines.push(`- 채널: ${author}`);
  }
  if (transcriptLang) {
    lines.push(`- 자막 언어: ${transcriptLang}`);
  }
  lines.push("");
  if (thumbnailUrl) {
    lines.push(`![썸네일](${thumbnailUrl})`);
    lines.push("");
  }
  if (description) {
    lines.push("## 설명");
    lines.push("");
    lines.push(description.trim());
    lines.push("");
  }
  lines.push("## 자막");
  lines.push("");
  if (transcriptLines.length === 0) {
    lines.push("자막 자동 추출에 실패했습니다.");
  } else {
    for (const line of transcriptLines) {
      lines.push(`- ${line}`);
    }
  }

  return {
    kind: "youtube-transcript",
    markdown: lines.join("\n"),
    assetBaseUrl: watchUrl,
    warning: transcriptLines.length === 0 ? "유튜브 자막 추출 실패" : "",
  };
}

function extractYouTubeVideoId(url) {
  try {
    const parsed = new URL(url);
    if (parsed.hostname.includes("youtu.be")) {
      return parsed.pathname.replace(/^\/+/, "").split("/")[0] || "";
    }
    if (parsed.hostname.includes("youtube.com")) {
      return parsed.searchParams.get("v") || "";
    }
    return "";
  } catch {
    return "";
  }
}

function extractInitialPlayerResponse(html) {
  const marker = "ytInitialPlayerResponse = ";
  const start = html.indexOf(marker);
  if (start === -1) {
    return null;
  }
  const jsonStart = start + marker.length;
  const end = html.indexOf(";</script>", jsonStart);
  if (end === -1) {
    return null;
  }
  const jsonText = html.slice(jsonStart, end);
  try {
    return JSON.parse(jsonText);
  } catch {
    return null;
  }
}

function pickBestYouTubeThumbnail(videoDetails) {
  const thumbs = videoDetails?.thumbnail?.thumbnails;
  if (!Array.isArray(thumbs) || thumbs.length === 0) {
    return "";
  }
  return thumbs[thumbs.length - 1]?.url || thumbs[0]?.url || "";
}

function normalizeYouTubeTrackUrl(url) {
  return url.replace(/\\u0026/g, "&").replace(/\\\//g, "/");
}

function parseYouTubeTranscriptXml(xml) {
  const lines = [];
  const regex = /<text\b[^>]*start="([^"]+)"[^>]*>([\s\S]*?)<\/text>/g;
  let match;
  while ((match = regex.exec(xml)) !== null) {
    const seconds = Number(match[1] || 0);
    const stamp = toTimeStamp(seconds);
    const text = decodeHtmlEntities(stripHtml(match[2] || "").trim());
    if (!text) {
      continue;
    }
    lines.push(`[${stamp}] ${text}`);
    if (lines.length >= 1200) {
      break;
    }
  }
  return lines;
}

function toTimeStamp(seconds) {
  const total = Math.max(0, Math.floor(seconds));
  const mm = String(Math.floor(total / 60)).padStart(2, "0");
  const ss = String(total % 60).padStart(2, "0");
  return `${mm}:${ss}`;
}

function stripHtml(input) {
  return input.replace(/<[^>]+>/g, "");
}

function decodeHtmlEntities(input) {
  return input
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#(\d+);/g, (_, num) => String.fromCharCode(Number(num) || 0))
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCharCode(Number.parseInt(hex, 16) || 0));
}

function plainTextToMarkdown(input) {
  const normalized = input.replace(/\r/g, "");
  const lines = normalized.split("\n");
  const out = [];
  for (const line of lines) {
    const trimmed = line.trimEnd();
    if (!trimmed) {
      out.push("");
      continue;
    }
    if (/^[=_-]{3,}$/.test(trimmed)) {
      continue;
    }
    out.push(trimmed);
  }
  return out.join("\n").replace(/\n{3,}/g, "\n\n").trim();
}

async function extractViaJina(url) {
  const jinaUrl = `https://r.jina.ai/http://${url}`;
  const response = await fetchTextOrJson(jinaUrl, {
    headers: {
      "User-Agent": USER_AGENT,
      Accept: "text/plain,*/*",
    },
  });

  if (!response.ok || typeof response.body !== "string") {
    return {
      kind: "jina",
      markdown: "",
      assetBaseUrl: url,
      warning: `Jina fetch failed: status ${response.status}`,
    };
  }

  const raw = response.body;
  const content = stripJinaEnvelope(raw);
  const warning = parseJinaWarning(raw, content);

  return {
    kind: "jina",
    markdown: warning.startsWith("원문 접근 제한") ? "" : content,
    assetBaseUrl: url,
    warning,
  };
}

function stripJinaEnvelope(raw) {
  const normalized = raw.replace(/\r/g, "");
  const marker = "Markdown Content:";
  const markerIndex = normalized.indexOf(marker);
  if (markerIndex === -1) {
    return normalized.trim();
  }
  return normalized.slice(markerIndex + marker.length).trim();
}

function parseJinaWarning(raw, content) {
  if (/Warning:\s*Target URL returned error 403/i.test(raw)) {
    return "원문 접근 제한(403)으로 자동 추출 실패";
  }
  if (!content || content.length < 40) {
    return "원문 본문이 너무 짧아 자동 추출 실패";
  }
  return "";
}

function cleanupExtractedMarkdown(markdown, sourceUrl) {
  let normalized = markdown.replace(/\r/g, "");
  normalized = normalized.replace(/\n{4,}/g, "\n\n\n").trim();

  if (/csdn\.net/i.test(sourceUrl)) {
    normalized = cleanupCsdnMarkdown(normalized);
  }

  return normalized;
}

function cleanupCsdnMarkdown(markdown) {
  const lines = markdown.split("\n");
  let start = lines.findIndex((line) => /一、前言|1[.、]\s*前言/.test(line));
  if (start > 20) {
    start -= 20;
  }
  if (start === -1) {
    start = lines.findIndex((line) => /图形学基础\|基于SDF的卡通阴影图/.test(line));
  }
  if (start === -1) {
    start = lines.findIndex((line) => /文章目录/.test(line));
  }
  if (start === -1) {
    start = 0;
  }
  const endMarkers = [
    /^###\s*评论/,
    /^评论\s*\d+/,
    /分类专栏/,
    /登录后您可以享受以下权益/,
    /^添加红包/,
    /^专栏目录/,
    /大家在看/,
    /最新文章/,
    /^###\s*热门文章/,
    /^###\s*分类专栏/,
    /公司介绍/,
  ];
  let end = lines.length;
  for (let i = Math.min(lines.length - 1, start + 40); i < lines.length; i += 1) {
    if (endMarkers.some((marker) => marker.test(lines[i]))) {
      end = i;
      break;
    }
  }
  return lines.slice(start, end).join("\n").trim();
}

async function localizeImages({
  markdown,
  sourceUrl,
  assetBaseUrl,
  slug,
  maxImages,
}) {
  const imageMap = new Map();
  const warnings = [];
  const candidates = collectImageCandidates(markdown);
  if (candidates.length === 0) {
    return { markdown, downloadedImages: 0, warnings };
  }

  const outputDir = path.join(PUBLIC_IMAGE_ROOT, slug);
  await fs.mkdir(outputDir, { recursive: true });

  let downloadedImages = 0;
  let rewritten = markdown;

  for (const rawRef of candidates) {
    if (downloadedImages >= maxImages) {
      warnings.push(`이미지 다운로드 한도(${maxImages}) 도달`);
      break;
    }
    if (imageMap.has(rawRef)) {
      rewritten = rewritten.split(rawRef).join(imageMap.get(rawRef));
      continue;
    }

    const resolvedUrl = resolveAssetUrl(rawRef, sourceUrl, assetBaseUrl);
    if (!resolvedUrl) {
      continue;
    }

    try {
      const response = await fetchBinary(resolvedUrl);
      if (!response.ok || !response.buffer) {
        warnings.push(`이미지 다운로드 실패: ${resolvedUrl} (status ${response.status})`);
        continue;
      }

      const ext = pickImageExt(resolvedUrl, response.contentType);
      const fileName = `image-${String(downloadedImages + 1).padStart(3, "0")}.${ext}`;
      const diskPath = path.join(outputDir, fileName);
      await fs.writeFile(diskPath, response.buffer);

      const publicPath = `/imported/toon-shader-links/${slug}/${fileName}`;
      imageMap.set(rawRef, publicPath);
      rewritten = rewritten.split(rawRef).join(publicPath);
      downloadedImages += 1;
    } catch (error) {
      warnings.push(`이미지 다운로드 예외: ${resolvedUrl} (${String(error)})`);
    }
  }

  return { markdown: rewritten, downloadedImages, warnings };
}

function collectImageCandidates(markdown) {
  const found = new Set();

  const markdownImgRegex = /!\[[^\]]*]\(([^)]+)\)/g;
  for (const match of markdown.matchAll(markdownImgRegex)) {
    const full = match[1].trim();
    if (!full) {
      continue;
    }
    const rawUrl = full.split(/\s+/)[0];
    if (rawUrl && !rawUrl.startsWith("data:")) {
      found.add(rawUrl);
    }
  }

  const htmlImgRegex = /<img\b[^>]*\bsrc=["']([^"']+)["'][^>]*>/gi;
  for (const match of markdown.matchAll(htmlImgRegex)) {
    const rawUrl = match[1].trim();
    if (rawUrl && !rawUrl.startsWith("data:")) {
      found.add(rawUrl);
    }
  }

  return [...found];
}

function resolveAssetUrl(rawRef, sourceUrl, assetBaseUrl) {
  if (!rawRef) {
    return "";
  }
  if (/^https?:\/\//i.test(rawRef)) {
    return rawRef;
  }
  if (rawRef.startsWith("//")) {
    const protocol = sourceUrl.startsWith("https://") ? "https:" : "http:";
    return `${protocol}${rawRef}`;
  }

  const base = assetBaseUrl || sourceUrl;
  try {
    return new URL(rawRef, base).toString();
  } catch {
    return "";
  }
}

function pickImageExt(url, contentType) {
  const type = (contentType || "").toLowerCase();
  if (type.includes("png")) {
    return "png";
  }
  if (type.includes("jpeg") || type.includes("jpg")) {
    return "jpg";
  }
  if (type.includes("webp")) {
    return "webp";
  }
  if (type.includes("gif")) {
    return "gif";
  }
  if (type.includes("svg")) {
    return "svg";
  }

  const pathname = new URL(url).pathname.toLowerCase();
  const extMatch = pathname.match(/\.([a-z0-9]{2,5})$/i);
  if (extMatch) {
    const ext = extMatch[1];
    if (["png", "jpg", "jpeg", "webp", "gif", "svg"].includes(ext)) {
      return ext === "jpeg" ? "jpg" : ext;
    }
  }
  return "png";
}

async function translateMarkdown(markdown) {
  const lines = markdown.replace(/\r/g, "").split("\n");
  const output = [];
  const normalBuffer = [];
  let inFence = false;

  async function flushNormal() {
    if (normalBuffer.length === 0) {
      return;
    }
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

async function translateTextPreservingTokens(input) {
  const protectedState = protectTokens(input);
  const translated = await translateText(protectedState.text);
  return restoreTokens(translated, protectedState.tokens);
}

function protectTokens(input) {
  let text = input;
  const tokens = [];

  const patterns = [
    /```[\s\S]*?```/g, // fenced snippets accidentally found inside chunk
    /`[^`\n]+`/g, // inline code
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

function shortHash(input) {
  return crypto.createHash("md5").update(input).digest("hex").slice(0, 8);
}

function escapeRegExp(input) {
  return input.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

async function translateText(text) {
  const key = text;
  if (translateCache.has(key)) {
    return translateCache.get(key);
  }

  const url = new URL(TRANSLATE_ENDPOINT);
  url.searchParams.set("client", "gtx");
  url.searchParams.set("sl", "auto");
  url.searchParams.set("tl", "ko");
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
      if (looksLikeJson(body)) {
        try {
          body = JSON.parse(body);
        } catch {
          // keep as text
        }
      }
    }
    return { ok: response.ok, status: response.status, body, contentType };
  } finally {
    clearTimeout(timeout);
  }
}

async function fetchBinary(url) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  try {
    const response = await fetch(url, {
      headers: {
        "User-Agent": USER_AGENT,
        Accept: "image/*,*/*;q=0.8",
      },
      redirect: "follow",
      signal: controller.signal,
    });
    if (!response.ok) {
      return { ok: false, status: response.status, buffer: null, contentType: "" };
    }
    const arrayBuffer = await response.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    return {
      ok: true,
      status: response.status,
      buffer,
      contentType: response.headers.get("content-type") || "",
    };
  } finally {
    clearTimeout(timeout);
  }
}

function looksLikeJson(text) {
  const trimmed = text.trim();
  return (
    (trimmed.startsWith("{") && trimmed.endsWith("}")) ||
    (trimmed.startsWith("[") && trimmed.endsWith("]"))
  );
}

function toAsciiSlug(input) {
  const base = input
    .normalize("NFKD")
    .replace(/[^\x00-\x7F]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  if (base.length >= 4) {
    return base;
  }
  return `note-${shortHash(input)}`;
}

function uniqueStrings(values) {
  const out = [];
  const seen = new Set();
  for (const value of values) {
    if (!value || !value.trim()) {
      continue;
    }
    const trimmed = value.trim();
    if (seen.has(trimmed)) {
      continue;
    }
    seen.add(trimmed);
    out.push(trimmed);
  }
  return out;
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
