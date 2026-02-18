const HOME_PATH = "__home__";

const state = {
  manifest: [],
  manifestPathSet: new Set(),
  manifestGeneratedAt: "",
  filtered: [],
  currentPath: "",
  rendererName: "fallback",
  renderMarkdown: renderMarkdownFallback,
};

const el = {
  menuToggle: document.getElementById("menu-toggle"),
  sidebar: document.getElementById("sidebar"),
  homeBtn: document.getElementById("home-btn"),
  searchInput: document.getElementById("search-input"),
  rendererPill: document.getElementById("renderer-pill"),
  docCount: document.getElementById("doc-count"),
  docList: document.getElementById("doc-list"),
  docPath: document.getElementById("doc-path"),
  docTitle: document.getElementById("doc-title"),
  docSubtitle: document.getElementById("doc-subtitle"),
  docContent: document.getElementById("doc-content"),
  toc: document.getElementById("toc"),
};

init().catch((error) => {
  el.docContent.innerHTML = `<div class="error-box">초기화 실패: ${escapeHtml(
    error?.message || String(error)
  )}</div>`;
});

async function init() {
  bindEvents();
  await setupRenderer();
  await loadManifest();
  renderDocList();

  const initialState = decodeHashState();
  const firstPath = initialState.path || HOME_PATH;
  if (firstPath) {
    await openDocument(firstPath, {
      syncHash: !initialState.path,
      anchorId: initialState.anchorId,
    });
  } else {
    renderEmpty("문서를 찾을 수 없습니다. `book/*.md` 파일이 있는지 확인하세요.");
  }
}

function bindEvents() {
  el.menuToggle.addEventListener("click", () => {
    el.sidebar.classList.toggle("open");
  });

  el.searchInput.addEventListener("input", () => {
    renderDocList(el.searchInput.value.trim());
  });

  el.homeBtn.addEventListener("click", async () => {
    await openDocument(HOME_PATH, { syncHash: true });
    el.sidebar.classList.remove("open");
  });

  window.addEventListener("hashchange", async () => {
    const { path, anchorId } = decodeHashState();
    if (!path) {
      return;
    }

    if (path === state.currentPath) {
      scrollToAnchor(anchorId);
      return;
    }

    await openDocument(path, { syncHash: false, anchorId });
  });

  el.docContent.addEventListener("click", async (event) => {
    const link = event.target.closest("a[href]");
    if (!link || !el.docContent.contains(link)) {
      return;
    }

    const href = (link.getAttribute("href") || "").trim();
    if (!href || isExternalUrl(href)) {
      return;
    }

    const resolved = resolveInternalDocHref(href, state.currentPath);
    if (!resolved) {
      return;
    }

    event.preventDefault();
    await openDocument(resolved.path, { syncHash: true, anchorId: resolved.anchorId });
  });

  window.addEventListener("keydown", (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
      event.preventDefault();
      el.searchInput.focus();
      el.searchInput.select();
    }
  });
}

async function setupRenderer() {
  try {
    const mod = await import(
      "https://cdn.jsdelivr.net/npm/marked@13.0.3/lib/marked.esm.js"
    );

    if (mod?.marked) {
      mod.marked.setOptions({
        gfm: true,
        breaks: false,
        headerIds: false,
        mangle: false,
      });
      state.renderMarkdown = (markdown) => mod.marked.parse(markdown);
      state.rendererName = "marked (cdn)";
    }
  } catch {
    state.renderMarkdown = renderMarkdownFallback;
    state.rendererName = "fallback";
  }

  el.rendererPill.textContent = `Renderer: ${state.rendererName}`;
}

async function loadManifest() {
  const response = await fetch(
    `./book-manifest.json?v=${encodeURIComponent(Date.now())}`
  );

  if (!response.ok) {
    throw new Error(
      `book-manifest.json 로딩 실패 (${response.status} ${response.statusText})`
    );
  }

  const data = await response.json();
  if (!Array.isArray(data.files)) {
    throw new Error("book-manifest.json 형식이 올바르지 않습니다.");
  }

  state.manifest = data.files;
  state.manifestPathSet = new Set(data.files.map((doc) => sanitizePath(doc.path)).filter(Boolean));
  state.manifestGeneratedAt = data.generatedAt || "";
  state.filtered = data.files;
  el.docCount.textContent = `${data.files.length} files`;
}

function renderDocList(keyword = "") {
  const needle = keyword.toLowerCase();

  state.filtered = !needle
    ? state.manifest
    : state.manifest.filter((doc) => {
        return (
          doc.path.toLowerCase().includes(needle) ||
          (doc.title || "").toLowerCase().includes(needle)
        );
      });

  el.docList.innerHTML = "";
  el.docCount.textContent = `${state.filtered.length} files`;

  if (!state.filtered.length) {
    el.docList.innerHTML = `<p class="empty-state">검색 결과가 없습니다.</p>`;
    el.homeBtn.classList.toggle("active", state.currentPath === HOME_PATH);
    return;
  }

  for (const doc of state.filtered) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "doc-item-btn";
    if (doc.path === state.currentPath) {
      btn.classList.add("active");
    }

    btn.innerHTML = `
      <p class="doc-item-title">${escapeHtml(doc.title || doc.path)}</p>
      <p class="doc-item-path">${escapeHtml(doc.path)}</p>
    `;

    btn.addEventListener("click", async () => {
      await openDocument(doc.path, { syncHash: true });
      el.sidebar.classList.remove("open");
    });

    el.docList.appendChild(btn);
  }

  el.homeBtn.classList.toggle("active", state.currentPath === HOME_PATH);
}

async function openDocument(path, options = { syncHash: true, anchorId: "" }) {
  try {
    const requestedPath = String(path || "").trim();
    const safePath = requestedPath === HOME_PATH ? HOME_PATH : sanitizePath(requestedPath);
    if (!safePath) {
      throw new Error("유효하지 않은 경로입니다.");
    }

    state.currentPath = safePath;

    if (safePath === HOME_PATH) {
      if (options.syncHash) {
        syncHashState(safePath, options.anchorId);
      }

      el.docPath.textContent = "home";
      el.docTitle.textContent = "Unity Shader Study 페이지 맵";
      el.docSubtitle.textContent = "전체 문서 구조를 한 번에 보고 이동할 수 있습니다.";

      const html = state.renderMarkdown(buildHomeMarkdown());
      el.docContent.innerHTML = html;
      postProcessDocument();
      buildToc();
      scrollToAnchor(options.anchorId);
      renderDocList(el.searchInput.value.trim());
      return;
    }

    const response = await fetch(`/${safePath}?v=${encodeURIComponent(Date.now())}`);
    if (!response.ok) {
      throw new Error(`${response.status} ${response.statusText}`);
    }

    const raw = await response.text();
    const parsed = parseFrontmatter(raw);

    if (options.syncHash) {
      syncHashState(safePath, options.anchorId);
    }

    el.docPath.textContent = safePath;
    el.docTitle.textContent = parsed.title || guessTitleFromPath(safePath);
    el.docSubtitle.textContent = parsed.description || "문서를 읽는 중입니다.";

    const html = state.renderMarkdown(parsed.body);
    el.docContent.innerHTML = html;
    postProcessDocument();
    buildToc();
    scrollToAnchor(options.anchorId);
    renderDocList(el.searchInput.value.trim());
  } catch (error) {
    el.docContent.innerHTML = `<div class="error-box">문서 로딩 실패: ${escapeHtml(
      `${path} / ${error?.message || String(error)}`
    )}</div>`;
    el.toc.innerHTML = "";
  }
}

function postProcessDocument() {
  const headings = el.docContent.querySelectorAll("h1, h2, h3, h4");
  const slugMap = new Map();

  for (const heading of headings) {
    const text = heading.textContent?.trim() || "";
    if (!text) {
      continue;
    }

    const base = slugify(text) || "section";
    const count = slugMap.get(base) || 0;
    slugMap.set(base, count + 1);
    const id = count === 0 ? base : `${base}-${count + 1}`;
    heading.id = id;

    const anchor = document.createElement("a");
    anchor.className = "heading-link";
    anchor.href = `#${encodeURIComponent(state.currentPath)}::${encodeURIComponent(id)}`;
    anchor.textContent = text;
    heading.textContent = "";
    heading.appendChild(anchor);
  }

  const links = el.docContent.querySelectorAll("a[href]");
  for (const link of links) {
    const href = link.getAttribute("href") || "";
    if (isExternalUrl(href)) {
      link.setAttribute("target", "_blank");
      link.setAttribute("rel", "noopener noreferrer");
      continue;
    }

    const resolved = resolveInternalDocHref(href, state.currentPath);
    if (resolved) {
      const hash = buildHash(resolved.path, resolved.anchorId);
      link.setAttribute("href", hash);
    }
  }
}

function buildToc() {
  const headings = [...el.docContent.querySelectorAll("h2, h3, h4")];
  el.toc.innerHTML = "";

  if (!headings.length) {
    el.toc.innerHTML = `<p class="empty-state">목차가 없습니다.</p>`;
    return;
  }

  for (const heading of headings) {
    const anchor = heading.querySelector("a.heading-link");
    if (!anchor) {
      continue;
    }

    const level = heading.tagName.substring(1);
    const tocLink = document.createElement("a");
    tocLink.className = "toc-link";
    tocLink.dataset.level = level;
    tocLink.textContent = anchor.textContent || "";
    tocLink.href = `#${heading.id}`;
    tocLink.addEventListener("click", (event) => {
      event.preventDefault();
      heading.scrollIntoView({ behavior: "smooth", block: "start" });
    });
    el.toc.appendChild(tocLink);
  }
}

function parseFrontmatter(raw) {
  const text = raw.replace(/\r\n/g, "\n");
  if (!text.startsWith("---\n")) {
    return {
      title: extractH1(text),
      description: "",
      body: text,
    };
  }

  const endIndex = text.indexOf("\n---\n", 4);
  if (endIndex === -1) {
    return {
      title: extractH1(text),
      description: "",
      body: text,
    };
  }

  const frontmatter = text.slice(4, endIndex).split("\n");
  const body = text.slice(endIndex + 5);
  const meta = {};

  for (const line of frontmatter) {
    const m = line.match(/^([A-Za-z0-9_-]+)\s*:\s*(.+)\s*$/);
    if (!m) {
      continue;
    }
    meta[m[1].toLowerCase()] = stripQuoted(m[2]);
  }

  return {
    title: meta.title || extractH1(body),
    description: meta.description || "",
    body,
  };
}

function decodeHashState() {
  const rawHash = window.location.hash.replace(/^#/, "").trim();
  if (!rawHash) {
    return { path: "", anchorId: "" };
  }

  const [pathPart, ...anchorParts] = rawHash.split("::");
  return {
    path: safeDecodeURIComponent(pathPart),
    anchorId: safeDecodeURIComponent(anchorParts.join("::")),
  };
}

function buildHomeMarkdown() {
  const coreDocs = state.manifest.filter(
    (doc) => doc.path.startsWith("book/") && !doc.path.startsWith("book/generated/")
  );
  const generatedDocs = state.manifest.filter((doc) => doc.path.startsWith("book/generated/"));

  const coreList = coreDocs.length
    ? coreDocs
        .map(
          (doc, index) =>
            `${index + 1}. [${doc.title || guessTitleFromPath(doc.path)}](${doc.path})${
              doc.description ? ` - ${doc.description}` : ""
            }`
        )
        .join("\n")
    : "- 문서가 없습니다.";

  const generatedList = generatedDocs.length
    ? generatedDocs
        .map(
          (doc) =>
            `- [${doc.title || guessTitleFromPath(doc.path)}](${doc.path})${
              doc.description ? ` - ${doc.description}` : ""
            }`
        )
        .join("\n")
    : "- generated 문서가 없습니다.";

  const generatedAt = state.manifestGeneratedAt
    ? `- 매니페스트 갱신 시각: \`${state.manifestGeneratedAt}\``
    : "- 매니페스트 갱신 시각: 알 수 없음";

  return [
    "# Home",
    "Unity Shader Study 문서의 페이지 맵입니다. 아래 링크로 문서 간 이동이 가능합니다.",
    "",
    `- 총 문서 수: **${state.manifest.length}**`,
    generatedAt,
    "",
    "## Page Map",
    "",
    "### Main Chapters",
    coreList,
    "",
    "### Generated",
    generatedList,
    "",
    "### Quick Tips",
    "- 문서 안의 `[]()` 내부 링크는 뷰어 안에서 바로 이동합니다.",
    "- `Ctrl+K`로 문서 제목/경로를 빠르게 검색할 수 있습니다.",
  ].join("\n");
}

function buildHash(path, anchorId = "") {
  const encodedPath = encodeURIComponent(path);
  const encodedAnchor = anchorId ? `::${encodeURIComponent(anchorId)}` : "";
  return `#${encodedPath}${encodedAnchor}`;
}

function syncHashState(path, anchorId = "") {
  const hash = buildHash(path, anchorId);
  if (window.location.hash !== hash) {
    window.location.hash = hash;
  }
}

function resolveInternalDocHref(href, basePath) {
  const raw = String(href || "").trim();
  if (!raw || isExternalUrl(raw) || raw.startsWith("javascript:")) {
    return null;
  }

  if (raw.startsWith("#")) {
    const hashBody = raw.slice(1);
    const [pathPart, ...anchorParts] = hashBody.split("::");

    if (anchorParts.length) {
      const targetPath = normalizeInternalPath(pathPart, basePath);
      if (!targetPath) {
        return null;
      }
      return {
        path: targetPath,
        anchorId: normalizeAnchorId(anchorParts.join("::")),
      };
    }

    const anchorId = normalizeAnchorId(hashBody);
    if (!anchorId || !basePath) {
      return null;
    }
    return { path: basePath, anchorId };
  }

  const [pathPart, anchorPart = ""] = raw.split("#");
  const targetPath = normalizeInternalPath(pathPart, basePath);
  if (!targetPath) {
    return null;
  }

  return {
    path: targetPath,
    anchorId: normalizeAnchorId(anchorPart),
  };
}

function normalizeInternalPath(candidatePath, basePath) {
  const decoded = safeDecodeURIComponent(candidatePath).replace(/\\/g, "/").trim();
  if (!decoded) {
    return "";
  }

  if (decoded === HOME_PATH || decoded.toLowerCase() === "home") {
    return HOME_PATH;
  }

  const purePath = decoded.split("?")[0].trim();
  if (!/\.md$/i.test(purePath)) {
    return "";
  }

  let resolved = purePath;
  if (purePath.startsWith("/")) {
    resolved = purePath.replace(/^\/+/, "");
  } else if (!purePath.startsWith("book/")) {
    resolved = resolveRelativePath(basePath, purePath);
  }

  const safePath = sanitizePath(resolved);
  if (!safePath || !state.manifestPathSet.has(safePath)) {
    return "";
  }
  return safePath;
}

function resolveRelativePath(basePath, relativePath) {
  const base = basePath && basePath !== HOME_PATH ? basePath : "book/";
  const baseSegments = base.replace(/\\/g, "/").split("/");
  const lastSegment = baseSegments[baseSegments.length - 1] || "";
  if (lastSegment.toLowerCase().endsWith(".md")) {
    baseSegments.pop();
  }

  for (const segment of relativePath.split("/")) {
    if (!segment || segment === ".") {
      continue;
    }
    if (segment === "..") {
      if (baseSegments.length > 0) {
        baseSegments.pop();
      }
      continue;
    }
    baseSegments.push(segment);
  }

  return baseSegments.join("/");
}

function normalizeAnchorId(anchorId) {
  const decoded = safeDecodeURIComponent(anchorId).replace(/^#+/, "").trim();
  return decoded;
}

function scrollToAnchor(anchorId) {
  const normalized = normalizeAnchorId(anchorId);
  if (!normalized) {
    return;
  }

  const direct = findAnchorElement(normalized);
  if (direct) {
    direct.scrollIntoView({ behavior: "smooth", block: "start" });
    return;
  }

  const trimmed = normalized.replace(/^-+/, "");
  const slug = slugify(trimmed);
  const fallback = findAnchorElement(slug);
  if (fallback) {
    fallback.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

function findAnchorElement(id) {
  const value = String(id || "").trim();
  if (!value) {
    return null;
  }
  try {
    return el.docContent.querySelector(`#${CSS.escape(value)}`);
  } catch {
    return null;
  }
}

function isExternalUrl(href) {
  const value = String(href || "").trim().toLowerCase();
  return (
    value.startsWith("http://") ||
    value.startsWith("https://") ||
    value.startsWith("//") ||
    value.startsWith("mailto:") ||
    value.startsWith("tel:")
  );
}

function safeDecodeURIComponent(value) {
  try {
    return decodeURIComponent(String(value || "").trim());
  } catch {
    return String(value || "").trim();
  }
}

function sanitizePath(path) {
  const normalized = String(path || "")
    .replace(/\\/g, "/")
    .replace(/^\/+/, "");

  if (!normalized || normalized.includes("..")) {
    return "";
  }
  return normalized;
}

function renderEmpty(message) {
  el.docContent.innerHTML = `<p class="empty-state">${escapeHtml(message)}</p>`;
}

function guessTitleFromPath(path) {
  const last = path.split("/").pop() || path;
  return last.replace(/\.md$/i, "");
}

function extractH1(text) {
  const line = text
    .split("\n")
    .map((v) => v.trim())
    .find((v) => /^#\s+/.test(v));
  return line ? line.replace(/^#\s+/, "") : "";
}

function stripQuoted(value) {
  const v = value.trim();
  if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) {
    return v.slice(1, -1);
  }
  return v;
}

function slugify(input) {
  return input
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, "")
    .trim()
    .replace(/\s+/g, "-");
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function renderMarkdownFallback(markdown) {
  const lines = markdown.replace(/\r\n/g, "\n").split("\n");
  const htmlParts = [];

  let i = 0;
  let paragraph = [];
  let listOpen = "";

  const flushParagraph = () => {
    if (!paragraph.length) {
      return;
    }
    const text = paragraph.join(" ").trim();
    if (text) {
      htmlParts.push(`<p>${inlineFormat(text)}</p>`);
    }
    paragraph = [];
  };

  const closeList = () => {
    if (!listOpen) {
      return;
    }
    htmlParts.push(`</${listOpen}>`);
    listOpen = "";
  };

  while (i < lines.length) {
    const line = lines[i];

    if (/^\s*$/.test(line)) {
      flushParagraph();
      closeList();
      i += 1;
      continue;
    }

    const codeStart = line.match(/^```([A-Za-z0-9_-]+)?\s*$/);
    if (codeStart) {
      flushParagraph();
      closeList();
      const lang = codeStart[1] || "";
      i += 1;
      const block = [];
      while (i < lines.length && !/^```/.test(lines[i])) {
        block.push(lines[i]);
        i += 1;
      }
      if (i < lines.length && /^```/.test(lines[i])) {
        i += 1;
      }
      htmlParts.push(
        `<pre><code class="language-${escapeHtml(lang)}">${escapeHtml(
          block.join("\n")
        )}</code></pre>`
      );
      continue;
    }

    if (
      line.includes("|") &&
      i + 1 < lines.length &&
      /^\s*\|?[\s:-]+(\|[\s:-]+)+\|?\s*$/.test(lines[i + 1])
    ) {
      flushParagraph();
      closeList();

      const headers = splitTableRow(line);
      const aligns = parseAlignRow(lines[i + 1]);
      i += 2;

      const rows = [];
      while (i < lines.length && lines[i].includes("|") && !/^\s*$/.test(lines[i])) {
        rows.push(splitTableRow(lines[i]));
        i += 1;
      }

      let tableHtml = "<table><thead><tr>";
      headers.forEach((cell, idx) => {
        const align = aligns[idx] || "left";
        tableHtml += `<th style="text-align:${align}">${inlineFormat(cell)}</th>`;
      });
      tableHtml += "</tr></thead><tbody>";

      rows.forEach((row) => {
        tableHtml += "<tr>";
        row.forEach((cell, idx) => {
          const align = aligns[idx] || "left";
          tableHtml += `<td style="text-align:${align}">${inlineFormat(cell)}</td>`;
        });
        tableHtml += "</tr>";
      });

      tableHtml += "</tbody></table>";
      htmlParts.push(tableHtml);
      continue;
    }

    const heading = line.match(/^(#{1,6})\s+(.+)$/);
    if (heading) {
      flushParagraph();
      closeList();
      const level = heading[1].length;
      htmlParts.push(`<h${level}>${inlineFormat(heading[2])}</h${level}>`);
      i += 1;
      continue;
    }

    if (/^\s*>\s?/.test(line)) {
      flushParagraph();
      closeList();
      const quoteLines = [];
      while (i < lines.length && /^\s*>\s?/.test(lines[i])) {
        quoteLines.push(lines[i].replace(/^\s*>\s?/, ""));
        i += 1;
      }
      htmlParts.push(`<blockquote>${renderMarkdownFallback(quoteLines.join("\n"))}</blockquote>`);
      continue;
    }

    if (/^\s*(-{3,}|\*{3,}|_{3,})\s*$/.test(line)) {
      flushParagraph();
      closeList();
      htmlParts.push("<hr />");
      i += 1;
      continue;
    }

    const ul = line.match(/^\s*[-+*]\s+(.+)$/);
    if (ul) {
      flushParagraph();
      if (listOpen !== "ul") {
        closeList();
        listOpen = "ul";
        htmlParts.push("<ul>");
      }
      htmlParts.push(`<li>${inlineFormat(ul[1])}</li>`);
      i += 1;
      continue;
    }

    const ol = line.match(/^\s*\d+\.\s+(.+)$/);
    if (ol) {
      flushParagraph();
      if (listOpen !== "ol") {
        closeList();
        listOpen = "ol";
        htmlParts.push("<ol>");
      }
      htmlParts.push(`<li>${inlineFormat(ol[1])}</li>`);
      i += 1;
      continue;
    }

    if (listOpen) {
      closeList();
    }
    paragraph.push(line.trim());
    i += 1;
  }

  flushParagraph();
  closeList();
  return htmlParts.join("\n");
}

function inlineFormat(raw) {
  const placeholders = [];
  const tokenized = escapeHtml(raw).replace(/`([^`]+)`/g, (_, code) => {
    const token = `\u0000${placeholders.length}\u0000`;
    placeholders.push(`<code>${code}</code>`);
    return token;
  });

  let text = tokenized;
  text = text.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_m, label, href) => {
    const safeHref = href.replaceAll('"', "");
    return `<a href="${safeHref}">${label}</a>`;
  });
  text = text.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  text = text.replace(/__([^_]+)__/g, "<strong>$1</strong>");
  text = text.replace(/\*([^*]+)\*/g, "<em>$1</em>");
  text = text.replace(/_([^_]+)_/g, "<em>$1</em>");
  text = text.replace(/~~([^~]+)~~/g, "<del>$1</del>");

  text = text.replace(/\u0000(\d+)\u0000/g, (_m, index) => placeholders[Number(index)] || "");
  return text;
}

function splitTableRow(line) {
  let normalized = line.trim();
  if (normalized.startsWith("|")) {
    normalized = normalized.slice(1);
  }
  if (normalized.endsWith("|")) {
    normalized = normalized.slice(0, -1);
  }
  return normalized.split("|").map((cell) => cell.trim());
}

function parseAlignRow(line) {
  return splitTableRow(line).map((raw) => {
    const cell = raw.trim();
    if (cell.startsWith(":") && cell.endsWith(":")) {
      return "center";
    }
    if (cell.endsWith(":")) {
      return "right";
    }
    return "left";
  });
}
