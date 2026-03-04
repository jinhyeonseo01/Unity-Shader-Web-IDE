type GeneratedIndexSearchUi = {
  label: string;
  placeholder: string;
  search: string;
  reset: string;
  result: string;
};

export function mountSidebarResizeHandle(): void {
  const sidebarColumn = document.querySelector<HTMLElement>("[data-docs-sidebar-column]");
  const resizeHandle = document.querySelector<HTMLElement>("[data-sidebar-resize-handle]");
  if (!sidebarColumn || !resizeHandle) return;

  const html = document.documentElement;
  const style = getComputedStyle(html);
  const minRem = Number.parseFloat(style.getPropertyValue("--docs-sidebar-width-min")) || 22;
  const maxRem = Number.parseFloat(style.getPropertyValue("--docs-sidebar-width-max")) || 27.6;
  const storageKey = "docs.sidebar.width.rem";
  const resizeHintDismissStorageKey = "docs.sidebar.resize.hint.dismissed";
  const resizeHintDurationMs = 5200;

  const clampRem = (value: number) => Math.min(maxRem, Math.max(minRem, value));
  const roundRem = (value: number) => Math.round(value * 100) / 100;
  const pxToRem = (px: number) => {
    const rootFontPx = Number.parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
    return px / rootFontPx;
  };
  let resizeHintTimer: number | null = null;

  const hideResizeHint = (persistDismiss: boolean) => {
    if (resizeHintTimer !== null) {
      window.clearTimeout(resizeHintTimer);
      resizeHintTimer = null;
    }
    html.classList.remove("show-sidebar-resize-hint");
    if (!persistDismiss) return;
    try {
      localStorage.setItem(resizeHintDismissStorageKey, "1");
    } catch {
      // ignore storage errors in restricted contexts
    }
  };

  const shouldShowResizeHint = (): boolean => {
    try {
      return localStorage.getItem(resizeHintDismissStorageKey) !== "1";
    } catch {
      return true;
    }
  };

  const readSavedWidth = (): number | null => {
    try {
      const raw = localStorage.getItem(storageKey);
      if (!raw) return null;
      const parsed = Number(raw);
      if (!Number.isFinite(parsed)) return null;
      return clampRem(parsed);
    } catch {
      return null;
    }
  };

  const saveWidth = (value: number) => {
    try {
      localStorage.setItem(storageKey, String(roundRem(value)));
    } catch {
      // ignore storage errors in restricted contexts
    }
  };

  const applyWidth = (value: number) => {
    const next = roundRem(clampRem(value));
    html.style.setProperty("--docs-sidebar-width", `${next}rem`);
    return next;
  };

  const savedWidth = readSavedWidth();
  if (savedWidth !== null) {
    applyWidth(savedWidth);
  }
  if (shouldShowResizeHint()) {
    html.classList.add("show-sidebar-resize-hint");
    resizeHintTimer = window.setTimeout(() => {
      hideResizeHint(false);
    }, resizeHintDurationMs);
  }

  let pointerId: number | null = null;
  let startX = 0;
  let startWidthRem = 0;
  let currentWidthRem = savedWidth;

  const stopDragging = () => {
    if (pointerId === null) return;
    pointerId = null;
    html.classList.remove("is-sidebar-resizing");
    if (typeof currentWidthRem === "number" && Number.isFinite(currentWidthRem)) {
      saveWidth(currentWidthRem);
    }
  };

  resizeHandle.addEventListener("pointerdown", (event: PointerEvent) => {
    if (event.button !== 0 || pointerId !== null) return;
    hideResizeHint(true);
    pointerId = event.pointerId;
    startX = event.clientX;
    startWidthRem = pxToRem(sidebarColumn.getBoundingClientRect().width);
    currentWidthRem = startWidthRem;
    html.classList.add("is-sidebar-resizing");
    resizeHandle.setPointerCapture(event.pointerId);
    event.preventDefault();
  });

  resizeHandle.addEventListener("pointermove", (event: PointerEvent) => {
    if (pointerId === null || event.pointerId !== pointerId) return;
    const deltaX = event.clientX - startX;
    currentWidthRem = applyWidth(startWidthRem + pxToRem(deltaX));
  });

  resizeHandle.addEventListener("pointerup", (event: PointerEvent) => {
    if (pointerId === null || event.pointerId !== pointerId) return;
    if (resizeHandle.hasPointerCapture(event.pointerId)) {
      resizeHandle.releasePointerCapture(event.pointerId);
    }
    stopDragging();
  });

  resizeHandle.addEventListener("pointercancel", (event: PointerEvent) => {
    if (pointerId === null || event.pointerId !== pointerId) return;
    if (resizeHandle.hasPointerCapture(event.pointerId)) {
      resizeHandle.releasePointerCapture(event.pointerId);
    }
    stopDragging();
  });
}

function resolveGeneratedIndexSearchUi(): GeneratedIndexSearchUi {
  const htmlLang = (document.documentElement.lang || "").toLowerCase();
  if (htmlLang.startsWith("en")) {
    return {
      label: "Search first column",
      placeholder: "Enter keyword",
      search: "Search",
      reset: "Reset",
      result: "Result",
    };
  }
  if (htmlLang.startsWith("zh")) {
    return {
      label: "搜索第一列",
      placeholder: "输入关键词",
      search: "搜索",
      reset: "重置",
      result: "结果",
    };
  }
  if (htmlLang.startsWith("ja")) {
    return {
      label: "1列目を検索",
      placeholder: "キーワードを入力",
      search: "検索",
      reset: "リセット",
      result: "結果",
    };
  }
  return {
    label: "첫 번째 열 검색",
    placeholder: "키워드 입력",
    search: "검색",
    reset: "초기화",
    result: "결과",
  };
}

function isGeneratedIndexRoute(pathname: string): boolean {
  const normalizedPath = pathname.endsWith("/") ? pathname.slice(0, -1) : pathname;
  return normalizedPath.startsWith("/generated/")
    || normalizedPath.startsWith("/en/generated/")
    || normalizedPath.startsWith("/zh/generated/")
    || normalizedPath.startsWith("/ja/generated/");
}

function normalizeCellText(text: string): string {
  return text.replace(/\s+/g, " ").trim();
}

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function scoreFirstColumnMatch(haystackLower: string, queryLower: string): number {
  if (!queryLower) return -1;
  if (haystackLower === queryLower) return 1200;

  const slashIndex = Math.max(haystackLower.lastIndexOf("/"), haystackLower.lastIndexOf("\\"));
  const basename = slashIndex >= 0 ? haystackLower.slice(slashIndex + 1) : haystackLower;
  if (basename === queryLower) return 1120;
  if (haystackLower.startsWith(queryLower)) return 1020;
  if (basename.startsWith(queryLower)) return 980;

  const wordRegex = new RegExp(`(^|[^a-z0-9])${escapeRegExp(queryLower)}([^a-z0-9]|$)`);
  if (wordRegex.test(haystackLower)) {
    const idx = haystackLower.indexOf(queryLower);
    return 860 - Math.min(idx, 400) * 0.45;
  }

  const includeIdx = haystackLower.indexOf(queryLower);
  if (includeIdx >= 0) {
    return 730 - Math.min(includeIdx, 500) * 0.4;
  }

  const tokens = queryLower.split(/\s+/).filter(Boolean);
  if (tokens.length > 1) {
    let tokenScore = 0;
    for (const token of tokens) {
      const tokenIdx = haystackLower.indexOf(token);
      if (tokenIdx < 0) return -1;
      tokenScore += 90 - Math.min(tokenIdx, 220) * 0.25;
    }
    return 520 + tokenScore;
  }

  let qPos = 0;
  let gaps = 0;
  for (let i = 0; i < haystackLower.length && qPos < queryLower.length; i += 1) {
    if (haystackLower[i] === queryLower[qPos]) {
      qPos += 1;
    } else if (qPos > 0) {
      gaps += 1;
    }
  }
  if (qPos === queryLower.length) {
    return 360 - Math.min(gaps, 220) * 0.35;
  }

  return -1;
}

export function mountGeneratedIndexTableSearch(options?: { skip?: boolean }): void {
  if (options?.skip) return;
  if (!isGeneratedIndexRoute(window.location.pathname || "")) return;

  const markdownBody = document.querySelector<HTMLElement>("article.markdown-body");
  if (!markdownBody) return;

  const tables = Array.from(markdownBody.querySelectorAll<HTMLTableElement>("table"));
  if (tables.length === 0) return;
  const generatedIndexSearchUi = resolveGeneratedIndexSearchUi();

  let controlId = 0;
  for (const table of tables) {
    const tbody = table.tBodies.item(0);
    if (!tbody) continue;

    const rows = Array.from(tbody.rows);
    if (rows.length === 0) continue;

    const indexedRows = rows.map((row, index) => {
      const firstCell = row.cells.item(0);
      const key = normalizeCellText(firstCell?.textContent || "");
      return {
        row,
        key,
        keyLower: key.toLowerCase(),
        originalIndex: index,
      };
    });
    if (indexedRows.every((entry) => entry.key.length === 0)) continue;

    controlId += 1;
    const control = document.createElement("section");
    control.className = "generated-index-search";

    const rowWrap = document.createElement("div");
    rowWrap.className = "generated-index-search-row";

    const label = document.createElement("label");
    const inputId = `generated-index-search-${controlId}`;
    label.className = "generated-index-search-label";
    label.setAttribute("for", inputId);
    label.textContent = generatedIndexSearchUi.label;

    const input = document.createElement("input");
    input.id = inputId;
    input.type = "search";
    input.className = "generated-index-search-input";
    input.placeholder = generatedIndexSearchUi.placeholder;
    input.autocomplete = "off";
    input.spellcheck = false;

    const searchButton = document.createElement("button");
    searchButton.type = "button";
    searchButton.className = "generated-index-search-btn";
    searchButton.textContent = generatedIndexSearchUi.search;

    const resetButton = document.createElement("button");
    resetButton.type = "button";
    resetButton.className = "generated-index-search-btn is-secondary";
    resetButton.textContent = generatedIndexSearchUi.reset;

    rowWrap.append(label, input, searchButton, resetButton);

    const status = document.createElement("p");
    status.className = "generated-index-search-status";

    control.append(rowWrap, status);
    table.parentElement?.insertBefore(control, table);

    const applyFilter = (rawQuery: string) => {
      const query = rawQuery.trim().toLowerCase();
      for (const entry of indexedRows) {
        entry.row.style.display = "none";
      }

      if (!query) {
        const sortedAll = [...indexedRows].sort((a, b) => a.originalIndex - b.originalIndex);
        for (const entry of sortedAll) {
          entry.row.style.display = "";
          tbody.appendChild(entry.row);
        }
        status.textContent = `${generatedIndexSearchUi.result}: ${indexedRows.length} / ${indexedRows.length}`;
        return;
      }

      const matches = indexedRows
        .map((entry) => ({
          entry,
          score: scoreFirstColumnMatch(entry.keyLower, query),
        }))
        .filter((item) => item.score >= 0)
        .sort((a, b) => (
          b.score - a.score
          || a.entry.key.localeCompare(b.entry.key)
          || a.entry.originalIndex - b.entry.originalIndex
        ));

      for (const item of matches) {
        item.entry.row.style.display = "";
        tbody.appendChild(item.entry.row);
      }

      status.textContent = `${generatedIndexSearchUi.result}: ${matches.length} / ${indexedRows.length}`;
    };

    searchButton.addEventListener("click", () => {
      applyFilter(input.value);
    });
    resetButton.addEventListener("click", () => {
      input.value = "";
      applyFilter("");
      input.focus();
    });
    input.addEventListener("keydown", (event) => {
      if (event.key !== "Enter") return;
      event.preventDefault();
      applyFilter(input.value);
    });

    applyFilter("");
  }
}
