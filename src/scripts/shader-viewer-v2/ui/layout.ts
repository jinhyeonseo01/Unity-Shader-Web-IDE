import { Download, ExternalLink, FilePlus, FolderGit2, FolderOpen, FolderPlus, Languages, SlidersHorizontal, X } from "lucide";
import { getViewerV2Text, type ViewerV2Locale } from "../i18n";

type IconNode = Array<[tag: string, attrs: Record<string, string | number | undefined>]>;

const SVG_NS = "http://www.w3.org/2000/svg";
let viewerV2LayoutInstanceId = 0;

function createSvgElement<K extends keyof SVGElementTagNameMap>(tagName: K): SVGElementTagNameMap[K] {
  return document.createElementNS(SVG_NS, tagName);
}

function createLucideIcon(iconNode: IconNode, className: string): SVGSVGElement {
  const iconEl = createSvgElement("svg");
  iconEl.setAttribute("viewBox", "0 0 24 24");
  iconEl.setAttribute("fill", "none");
  iconEl.setAttribute("stroke", "currentColor");
  iconEl.setAttribute("stroke-width", "2");
  iconEl.setAttribute("stroke-linecap", "round");
  iconEl.setAttribute("stroke-linejoin", "round");
  iconEl.setAttribute("aria-hidden", "true");
  iconEl.setAttribute("focusable", "false");
  iconEl.setAttribute("class", className);

  for (const [tagName, attrs] of iconNode) {
    const child = document.createElementNS(SVG_NS, tagName);
    for (const [name, value] of Object.entries(attrs)) {
      if (value === undefined) continue;
      child.setAttribute(name, String(value));
    }
    iconEl.appendChild(child);
  }

  return iconEl;
}

function mountLayoutIcons(root: HTMLElement): void {
  const iconHosts: Array<[selector: string, icon: IconNode]> = [
    ["[data-svv2-icon-language]", Languages as IconNode],
    ["[data-svv2-icon-github]", FolderGit2 as IconNode],
    ["[data-svv2-icon-external]", ExternalLink as IconNode],
    ["[data-svv2-icon-create-folder]", FolderPlus as IconNode],
    ["[data-svv2-icon-create-file]", FilePlus as IconNode],
    ["[data-svv2-icon-load-zip]", FolderOpen as IconNode],
    ["[data-svv2-icon-export-zip]", Download as IconNode],
    ["[data-svv2-icon-highlight-settings]", SlidersHorizontal as IconNode],
    ["[data-svv2-icon-highlight-settings-close]", X as IconNode],
  ];
  for (const [selector, icon] of iconHosts) {
    const host = root.querySelector<HTMLElement>(selector);
    if (!host) continue;
    host.replaceChildren(createLucideIcon(icon, "shader-viewer-v2-action-icon"));
  }
}

export type ViewerV2Layout = {
  shellEl: HTMLElement;
  mainEl: HTMLElement;
  filesPanelEl: HTMLElement;
  outlinePanelEl: HTMLElement;
  tabStripEl: HTMLElement;
  featureNavEl: HTMLElement;
  topbarCounterEl: HTMLElement;
  languageLabelEl: HTMLElement;
  languageSelectEl: HTMLSelectElement;
  codePageEl: HTMLElement;
  indexPageEl: HTMLElement;
  indexTitleEl: HTMLElement;
  indexDescriptionEl: HTMLElement;
  indexSearchInputEl: HTMLInputElement;
  indexKindSelectEl: HTMLSelectElement;
  indexSummaryEl: HTMLElement;
  indexListEl: HTMLElement;
  indexEmptyEl: HTMLElement;
  graphPageEl: HTMLElement;
  graphRootEl: HTMLElement;
  docsPageEl: HTMLElement;
  docsLayoutEl: HTMLElement;
  docsContentEl: HTMLElement;
  docsTocEl: HTMLElement;
  docsTocListEl: HTMLElement;
  docsLightboxEl: HTMLElement;
  docsLightboxImageEl: HTMLImageElement;
  docsLightboxCaptionEl: HTMLElement;
  docsLightboxCloseEl: HTMLButtonElement;
  symbolsPageEl: HTMLElement;
  shortcutsPageEl: HTMLElement;
  symbolsSummaryEl: HTMLElement;
  symbolsDetailEl: HTMLElement;
  filesTitleEl: HTMLElement;
  filesSubtitleEl: HTMLElement;
  filesSelectionSummaryEl: HTMLElement;
  filesActionsEl: HTMLElement;
  filesCreateFolderEl: HTMLButtonElement;
  filesCreateFileEl: HTMLButtonElement;
  filesLoadZipEl: HTMLButtonElement;
  filesExportZipEl: HTMLButtonElement;
  filesZipInputEl: HTMLInputElement;
  filesToggleButtonEl: HTMLButtonElement;
  outlineToggleButtonEl: HTMLButtonElement;
  filesSearchInputEl: HTMLInputElement;
  filesListEl: HTMLElement;
  filesEmptyEl: HTMLElement;
  outlineListEl: HTMLElement;
  symbolLoadIndicatorEl: HTMLElement;
  symbolRetryButtonEl: HTMLButtonElement;
  toolbarStatusEl: HTMLElement;
  navBackEl: HTMLButtonElement;
  navForwardEl: HTMLButtonElement;
  modeSelectEl: HTMLSelectElement;
  exportButtonEl: HTMLButtonElement;
  shareButtonEl: HTMLButtonElement;
  highlightSettingsButtonEl: HTMLButtonElement;
  highlightSettingsPopoverEl: HTMLElement;
  highlightSettingsCloseEl: HTMLButtonElement;
  highlightSettingsTabGeneralEl: HTMLButtonElement;
  highlightSettingsTabAnalyzerEl: HTMLButtonElement;
  highlightSettingsPanelGeneralEl: HTMLElement;
  highlightSettingsPanelAnalyzerEl: HTMLElement;
  highlightSettingsGroupToggleEl: HTMLButtonElement;
  highlightSettingsGroupToggleStateEl: HTMLElement;
  highlightSettingsToggleEl: HTMLButtonElement;
  highlightSettingsToggleStateEl: HTMLElement;
  highlightSettingsBackgroundPrepToggleEl: HTMLButtonElement;
  highlightSettingsBackgroundPrepToggleStateEl: HTMLElement;
  highlightSettingsRangeToggleEl: HTMLButtonElement;
  highlightSettingsRangeToggleStateEl: HTMLElement;
  highlightSettingsClearSymbolCacheEl: HTMLButtonElement;
  highlightSettingsClearCacheEl: HTMLButtonElement;
  highlightSettingsResetSettingsEl: HTMLButtonElement;
  highlightSettingsResetWorkspaceEl: HTMLButtonElement;
  highlightSettingsPresetSelectEl: HTMLSelectElement;
  highlightSettingsExportEl: HTMLButtonElement;
  highlightSettingsImportEl: HTMLButtonElement;
  highlightSettingsImportInputEl: HTMLInputElement;
  highlightSettingsMacroSectionsEl: HTMLElement;
  highlightSettingsMacroSearchInputEl: HTMLInputElement;
  highlightSettingsBridgeSummaryEl: HTMLElement;
  highlightSettingsBridgeHostSelectEl: HTMLSelectElement;
  highlightSettingsBridgeProgramSelectEl: HTMLSelectElement;
  highlightSettingsBridgeManualSelectEl: HTMLSelectElement;
  highlightSettingsBridgeManualAddEl: HTMLButtonElement;
  highlightSettingsBridgeManualListEl: HTMLElement;
  highlightSettingsMacroTabPresetsEl: HTMLButtonElement;
  highlightSettingsMacroTabIndividualEl: HTMLButtonElement;
  highlightSettingsMacroPanelPresetsEl: HTMLElement;
  highlightSettingsMacroPanelIndividualEl: HTMLElement;
  highlightSettingsBridgeResetEl: HTMLButtonElement;
  editorEl: HTMLElement;
  quickStartEl: HTMLElement;
  zoomOutEl: HTMLButtonElement;
  zoomInEl: HTMLButtonElement;
  zoomResetEl: HTMLButtonElement;
  zoomValueEl: HTMLElement;
  loadingEl: HTMLElement;
  loadingStackEl: HTMLElement;
  workspaceContextMenuEl: HTMLElement;
};

export function mountViewerV2Layout(root: HTMLElement, locale: ViewerV2Locale): ViewerV2Layout {
  const text = (key: Parameters<typeof getViewerV2Text>[1], params?: Record<string, string | number>) =>
    getViewerV2Text(locale, key, params);
  const highlightSettingsPopoverId = `svv2-highlight-settings-${++viewerV2LayoutInstanceId}`;

  root.innerHTML = `
    <header class="shader-viewer-v2-topbar">
      <nav class="shader-viewer-v2-feature-nav shader-viewer-v2-feature-nav--global" data-svv2-feature-nav aria-label="${text("layout.featureNav.aria")}"></nav>
      <div class="shader-viewer-v2-topbar-right">
        <span class="shader-viewer-v2-topbar-counter" data-svv2-topbar-counter>total: - today: -</span>
        <div class="shader-viewer-v2-language-picker" data-svv2-language-label>
          <span class="shader-viewer-v2-language-icon-slot" data-svv2-icon-language aria-hidden="true"></span>
          <span class="shader-viewer-v2-language-label-text">${text("language.label")}</span>
          <select
            class="shader-viewer-v2-language-select"
            data-svv2-language-select
            aria-label="${text("language.label")}"
          ></select>
        </div>
        <a
          class="shader-viewer-v2-github-link"
          href="https://github.com/jinhyeonseo01"
          target="_blank"
          rel="noopener noreferrer"
          title="${text("topbar.github.title")}"
          aria-label="${text("topbar.github.aria")}"
        >
          <span class="shader-viewer-v2-github-icon-slot" data-svv2-icon-github aria-hidden="true"></span>
          <span class="shader-viewer-v2-github-label">${text("topbar.github.label")}</span>
          <span class="shader-viewer-v2-github-external-slot" data-svv2-icon-external aria-hidden="true"></span>
        </a>
      </div>
    </header>
    <div class="shader-viewer-v2-shell" data-svv2-shell>
      <aside class="shader-viewer-v2-panel shader-viewer-v2-files" data-svv2-files-panel>
        <div class="shader-viewer-v2-panel-head">
          <div class="shader-viewer-v2-panel-head-left">
            <span class="shader-viewer-v2-panel-title" data-svv2-files-title>${text("layout.files.title")}</span>
            <span class="shader-viewer-v2-panel-subtitle" data-svv2-files-subtitle>${text("layout.files.subtitle.generated")}</span>
          </div>
          <div class="shader-viewer-v2-panel-head-right">
            <span class="shader-viewer-v2-files-selection-summary" data-svv2-files-selection hidden>${text("layout.files.selection.default")}</span>
            <div class="shader-viewer-v2-panel-actions" data-svv2-files-actions hidden>
              <button
                type="button"
                class="shader-viewer-v2-icon-btn shader-viewer-v2-icon-btn--workspace"
                data-svv2-create-folder
                title="${text("layout.workspaceAction.createFolder.title")}"
                aria-label="${text("layout.workspaceAction.createFolder.aria")}"
              >
                <span class="shader-viewer-v2-icon-slot" data-svv2-icon-create-folder></span>
              </button>
              <button
                type="button"
                class="shader-viewer-v2-icon-btn shader-viewer-v2-icon-btn--workspace"
                data-svv2-create-file
                title="${text("layout.workspaceAction.createFile.title")}"
                aria-label="${text("layout.workspaceAction.createFile.aria")}"
              >
                <span class="shader-viewer-v2-icon-slot" data-svv2-icon-create-file></span>
              </button>
              <button
                type="button"
                class="shader-viewer-v2-icon-btn shader-viewer-v2-icon-btn--workspace"
                data-svv2-load-zip
                title="${text("layout.workspaceAction.loadZip.title")}"
                aria-label="${text("layout.workspaceAction.loadZip.aria")}"
              >
                <span class="shader-viewer-v2-icon-slot" data-svv2-icon-load-zip></span>
              </button>
              <button
                type="button"
                class="shader-viewer-v2-icon-btn shader-viewer-v2-icon-btn--workspace"
                data-svv2-export-zip
                title="${text("layout.workspaceAction.exportZip.title")}"
                aria-label="${text("layout.workspaceAction.exportZip.aria")}"
              >
                <span class="shader-viewer-v2-icon-slot" data-svv2-icon-export-zip></span>
              </button>
              <input type="file" accept=".zip,application/zip" hidden data-svv2-zip-input />
            </div>
            <button type="button" class="shader-viewer-v2-btn" data-svv2-files-toggle aria-label="${text("layout.files.toggle.aria")}">◀</button>
          </div>
        </div>
        <div class="shader-viewer-v2-files-search">
          <span class="shader-viewer-v2-search-icon" aria-hidden="true">⌕</span>
          <input
            type="search"
            class="shader-viewer-v2-search-input"
            data-svv2-files-search
            placeholder="${text("layout.files.search.generated")}"
            spellcheck="false"
            autocomplete="off"
          />
        </div>
        <div class="shader-viewer-v2-list" data-svv2-files-list></div>
        <p class="shader-viewer-v2-empty" data-svv2-files-empty hidden>${text("layout.files.empty.generated")}</p>
      </aside>
      <aside class="shader-viewer-v2-panel shader-viewer-v2-outline" data-svv2-outline-panel>
        <div class="shader-viewer-v2-panel-head">
          <span class="shader-viewer-v2-panel-title">${text("layout.outline.title")}</span>
          <button type="button" class="shader-viewer-v2-btn" data-svv2-outline-toggle aria-label="${text("layout.outline.toggle.aria")}">▶</button>
        </div>
        <div class="shader-viewer-v2-list" data-svv2-outline-list></div>
      </aside>
      <section class="shader-viewer-v2-main" data-svv2-main>
        <header class="shader-viewer-v2-toolbar">
          <div class="shader-viewer-v2-toolbar-left">
            <button type="button" class="shader-viewer-v2-btn" data-svv2-nav-back title="${text("layout.toolbar.back.title")}">${text("layout.toolbar.back")}</button>
            <button type="button" class="shader-viewer-v2-btn" data-svv2-nav-forward title="${text("layout.toolbar.forward.title")}">${text("layout.toolbar.forward")}</button>
            <select
              class="shader-viewer-v2-mode-select"
              data-svv2-mode-select
              aria-label="${text("layout.toolbar.mode.view")}"
            >
              <option value="view">${text("editor.mode.view")}</option>
              <option value="edit">${text("editor.mode.edit")}</option>
            </select>
            <button type="button" class="shader-viewer-v2-btn" data-svv2-export>${text("layout.toolbar.export")}</button>
            <button type="button" class="shader-viewer-v2-btn" data-svv2-share>${text("layout.toolbar.share")}</button>
          </div>
          <div class="shader-viewer-v2-toolbar-right">
            <span class="shader-viewer-v2-symbol-load-indicator" data-svv2-symbol-load hidden>
              ${text("layout.symbols.loading")}
            </span>
            <button
              type="button"
              class="shader-viewer-v2-btn shader-viewer-v2-symbol-retry"
              data-svv2-symbol-retry
              title="${text("status.symbol.retry.button.title")}"
              hidden
            >
              ${text("status.symbol.retry.button.label")}
            </button>
            <p class="shader-viewer-v2-status" data-svv2-status>${text("layout.status.ready")}</p>
            <button
              type="button"
              class="shader-viewer-v2-btn shader-viewer-v2-btn--subtle shader-viewer-v2-highlight-settings-button"
              data-svv2-highlight-settings-button
              title="${text("layout.highlightSettings.button.title")}"
              aria-label="${text("layout.highlightSettings.button.aria")}"
              aria-haspopup="dialog"
              aria-controls="${highlightSettingsPopoverId}"
              aria-expanded="false"
            >
              <span class="shader-viewer-v2-icon-slot shader-viewer-v2-icon-slot--inline" data-svv2-icon-highlight-settings></span>
              <span>${text("layout.highlightSettings.button.label")}</span>
            </button>
          </div>
        </header>
        <div class="shader-viewer-v2-tabs" data-svv2-tab-strip></div>
        <div class="shader-viewer-v2-workbench">
          <div class="shader-viewer-v2-pages">
            <section class="shader-viewer-v2-page is-active" data-svv2-page-code>
              <div class="shader-viewer-v2-editor" data-svv2-editor></div>
              <section class="shader-viewer-v2-quick-start" data-svv2-quick-start hidden></section>
            </section>
            <section class="shader-viewer-v2-page shader-viewer-v2-index-page" data-svv2-page-index>
              <div class="shader-viewer-v2-index-shell">
                <header class="shader-viewer-v2-index-header">
                  <h2 class="shader-viewer-v2-info-title shader-viewer-v2-index-title" data-svv2-index-title>${text("index.title")}</h2>
                  <p class="shader-viewer-v2-info-text shader-viewer-v2-index-description" data-svv2-index-description>${text("index.description")}</p>
                </header>
                <div class="shader-viewer-v2-index-controls">
                  <div class="shader-viewer-v2-files-search shader-viewer-v2-files-search--index">
                    <span class="shader-viewer-v2-search-icon" aria-hidden="true">⌕</span>
                    <input
                      type="search"
                      class="shader-viewer-v2-search-input"
                      data-svv2-index-search
                      placeholder="${text("index.search.placeholder")}"
                      spellcheck="false"
                      autocomplete="off"
                    />
                  </div>
                  <select class="shader-viewer-v2-mode-select shader-viewer-v2-index-kind-select" data-svv2-index-kind aria-label="${text("index.kind.all")}"></select>
                </div>
                <p class="shader-viewer-v2-info-text shader-viewer-v2-index-summary" data-svv2-index-summary>${text("index.summary.loading")}</p>
                <div class="shader-viewer-v2-index-list" data-svv2-index-list></div>
                <p class="shader-viewer-v2-empty shader-viewer-v2-index-empty" data-svv2-index-empty hidden>${text("index.empty.loading")}</p>
              </div>
            </section>
            <section class="shader-viewer-v2-page shader-viewer-v2-graph-page" data-svv2-page-graph>
              <div class="shader-refgraph-root shader-viewer-v2-graph-root" data-svv2-graph-root></div>
            </section>
            <section class="shader-viewer-v2-page shader-viewer-v2-docs-page" data-svv2-page-docs>
              <div class="shader-viewer-v2-docs-layout" data-svv2-docs-layout>
                <article class="shader-viewer-v2-docs-content markdown-body" data-svv2-docs-content></article>
                <aside class="shader-viewer-v2-docs-toc" data-svv2-docs-toc hidden>
                  <p class="shader-viewer-v2-docs-toc-title">${text("layout.outline.title")}</p>
                  <nav
                    class="shader-viewer-v2-docs-toc-list"
                    data-svv2-docs-toc-list
                    aria-label="${text("layout.outline.title")}"
                  ></nav>
                </aside>
              </div>
            </section>
            <div class="shader-viewer-v2-docs-lightbox" data-svv2-docs-lightbox hidden aria-hidden="true">
              <button
                type="button"
                class="shader-viewer-v2-docs-lightbox-close"
                data-svv2-docs-lightbox-close
                aria-label="${text("layout.highlightSettings.popover.close")}"
              >
                ×
              </button>
              <figure class="shader-viewer-v2-docs-lightbox-figure">
                <img class="shader-viewer-v2-docs-lightbox-image" data-svv2-docs-lightbox-image alt="" />
                <figcaption class="shader-viewer-v2-docs-lightbox-caption" data-svv2-docs-lightbox-caption hidden></figcaption>
              </figure>
            </div>
            <section class="shader-viewer-v2-page shader-viewer-v2-info-page" data-svv2-page-symbols>
              <h2 class="shader-viewer-v2-info-title">${text("layout.symbols.title")}</h2>
              <p class="shader-viewer-v2-info-text" data-svv2-symbols-summary>${text("layout.symbols.summary.loading")}</p>
              <p class="shader-viewer-v2-info-text" data-svv2-symbols-detail>${text("layout.symbols.detail.loading")}</p>
            </section>
            <section class="shader-viewer-v2-page shader-viewer-v2-info-page" data-svv2-page-shortcuts>
              <h2 class="shader-viewer-v2-info-title">${text("layout.shortcuts.title")}</h2>
              <ul class="shader-viewer-v2-shortcut-list">
                <li><code>${text("layout.shortcuts.definition")}</code></li>
                <li><code>${text("layout.shortcuts.history")}</code></li>
                <li><code>${text("layout.shortcuts.completion")}</code></li>
                <li><code>${text("layout.shortcuts.export")}</code></li>
                <li><code>${text("layout.shortcuts.closeTab")}</code></li>
                <li><code>${text("layout.shortcuts.zoom")}</code></li>
              </ul>
            </section>
          </div>
        </div>
        <footer class="shader-viewer-v2-footer">
          <div class="shader-viewer-v2-zoom" role="group" aria-label="${text("layout.zoom.aria")}">
            <button type="button" class="shader-viewer-v2-icon-btn" data-svv2-zoom-out aria-label="${text("layout.zoom.out.aria")}">-</button>
            <button
              type="button"
              class="shader-viewer-v2-zoom-value"
              data-svv2-zoom-reset
              title="${text("layout.zoom.reset.title")}"
              aria-label="${text("layout.zoom.reset.aria")}"
            >
              <span data-svv2-zoom-value>100%</span>
            </button>
            <button type="button" class="shader-viewer-v2-icon-btn" data-svv2-zoom-in aria-label="${text("layout.zoom.in.aria")}">+</button>
          </div>
        </footer>
      </section>
    </div>
    <section
      class="shader-viewer-v2-highlight-settings-popover"
      id="${highlightSettingsPopoverId}"
      data-svv2-highlight-settings-popover
      role="dialog"
      aria-label="${text("layout.highlightSettings.title")}"
      hidden
    >
      <div class="shader-viewer-v2-highlight-settings-popover-head">
        <div class="shader-viewer-v2-highlight-settings-popover-head-copy">
          <p class="shader-viewer-v2-highlight-settings-title">${text("layout.highlightSettings.title")}</p>
          <p class="shader-viewer-v2-highlight-settings-description">${text("layout.highlightSettings.description")}</p>
        </div>
        <button
          type="button"
          class="shader-viewer-v2-icon-btn shader-viewer-v2-highlight-settings-close"
          data-svv2-highlight-settings-close
          title="${text("layout.highlightSettings.close.title")}"
          aria-label="${text("layout.highlightSettings.close.aria")}"
        >
          <span class="shader-viewer-v2-icon-slot shader-viewer-v2-icon-slot--inline" data-svv2-icon-highlight-settings-close></span>
        </button>
      </div>
      <div class="shader-viewer-v2-highlight-settings-tabs" role="tablist" aria-label="${text("layout.highlightSettings.tabs.aria")}">
        <button
          type="button"
          class="shader-viewer-v2-highlight-settings-tab"
          data-svv2-highlight-settings-tab-analyzer
          role="tab"
          aria-selected="false"
        >
          ${text("layout.highlightSettings.tabs.analyzer")}
        </button>
        <button
          type="button"
          class="shader-viewer-v2-highlight-settings-tab is-active"
          data-svv2-highlight-settings-tab-general
          role="tab"
          aria-selected="true"
        >
          ${text("layout.highlightSettings.tabs.general")}
        </button>
      </div>
      <div class="shader-viewer-v2-highlight-settings-panel shader-viewer-v2-highlight-settings-panel--general" data-svv2-highlight-settings-panel-general>
      <section class="shader-viewer-v2-highlight-settings-group">
        <div class="shader-viewer-v2-highlight-settings-group-head">
          <div class="shader-viewer-v2-highlight-settings-group-head-copy">
            <p class="shader-viewer-v2-highlight-settings-group-title">${text("layout.highlightSettings.preciseTracking.title")}</p>
            <p class="shader-viewer-v2-highlight-settings-group-description">${text("layout.highlightSettings.preciseTracking.description")}</p>
          </div>
          <button
            type="button"
            class="shader-viewer-v2-switch shader-viewer-v2-highlight-settings-group-toggle"
            data-svv2-highlight-settings-group-toggle
            aria-label="${text("layout.highlightSettings.preciseTracking.aria")}"
            aria-pressed="false"
          >
            <span class="shader-viewer-v2-switch-track">
              <span class="shader-viewer-v2-switch-thumb"></span>
            </span>
            <span class="shader-viewer-v2-switch-label" data-svv2-highlight-settings-group-toggle-state>${text("layout.highlightSettings.state.off")}</span>
          </button>
        </div>
        <div class="shader-viewer-v2-highlight-settings-group-children">
          <div class="shader-viewer-v2-highlight-settings-row shader-viewer-v2-highlight-settings-row--nested">
            <div class="shader-viewer-v2-highlight-settings-copy">
              <p class="shader-viewer-v2-highlight-settings-row-title">${text("layout.highlightSettings.backgroundPreparation.title")}</p>
              <p class="shader-viewer-v2-highlight-settings-row-description">${text("layout.highlightSettings.backgroundPreparation.description")}</p>
            </div>
            <button
              type="button"
              class="shader-viewer-v2-switch"
              data-svv2-highlight-settings-background-toggle
              aria-label="${text("layout.highlightSettings.backgroundPreparation.aria")}"
              aria-pressed="false"
            >
              <span class="shader-viewer-v2-switch-track">
                <span class="shader-viewer-v2-switch-thumb"></span>
              </span>
              <span class="shader-viewer-v2-switch-label" data-svv2-highlight-settings-background-toggle-state>${text("layout.highlightSettings.state.off")}</span>
            </button>
          </div>
          <div class="shader-viewer-v2-highlight-settings-row shader-viewer-v2-highlight-settings-row--nested">
            <div class="shader-viewer-v2-highlight-settings-copy">
              <p class="shader-viewer-v2-highlight-settings-row-title">${text("layout.highlightSettings.inactiveDim.title")}</p>
              <p class="shader-viewer-v2-highlight-settings-row-description">${text("layout.highlightSettings.inactiveDim.description")}</p>
            </div>
            <button
              type="button"
              class="shader-viewer-v2-switch"
              data-svv2-highlight-settings-toggle
              aria-label="${text("layout.highlightSettings.inactiveDim.aria")}"
              aria-pressed="false"
            >
              <span class="shader-viewer-v2-switch-track">
                <span class="shader-viewer-v2-switch-thumb"></span>
              </span>
              <span class="shader-viewer-v2-switch-label" data-svv2-highlight-settings-toggle-state>${text("layout.highlightSettings.state.off")}</span>
            </button>
          </div>
          <div class="shader-viewer-v2-highlight-settings-row shader-viewer-v2-highlight-settings-row--nested">
            <div class="shader-viewer-v2-highlight-settings-copy">
              <p class="shader-viewer-v2-highlight-settings-row-title">${text("layout.highlightSettings.inactiveRange.title")}</p>
              <p class="shader-viewer-v2-highlight-settings-row-description">${text("layout.highlightSettings.inactiveRange.description")}</p>
            </div>
            <button
              type="button"
              class="shader-viewer-v2-switch"
              data-svv2-highlight-settings-range-toggle
              aria-label="${text("layout.highlightSettings.inactiveRange.aria")}"
              aria-pressed="false"
            >
              <span class="shader-viewer-v2-switch-track">
                <span class="shader-viewer-v2-switch-thumb"></span>
              </span>
              <span class="shader-viewer-v2-switch-label" data-svv2-highlight-settings-range-toggle-state>${text("layout.highlightSettings.state.off")}</span>
            </button>
          </div>
        </div>
      </section>
      <div class="shader-viewer-v2-highlight-settings-maintenance">
        <div class="shader-viewer-v2-highlight-settings-row shader-viewer-v2-highlight-settings-row--action">
          <div class="shader-viewer-v2-highlight-settings-copy">
            <p class="shader-viewer-v2-highlight-settings-row-title">${text("layout.highlightSettings.symbolCacheClear.title")}</p>
            <p class="shader-viewer-v2-highlight-settings-row-description">${text("layout.highlightSettings.symbolCacheClear.description")}</p>
          </div>
          <button
            type="button"
            class="shader-viewer-v2-btn shader-viewer-v2-btn--subtle"
            data-svv2-highlight-settings-clear-symbol-cache
            title="${text("layout.highlightSettings.symbolCacheClear.description")}"
          >
            ${text("layout.highlightSettings.symbolCacheClear.button")}
          </button>
        </div>
        <div class="shader-viewer-v2-highlight-settings-row shader-viewer-v2-highlight-settings-row--action">
          <div class="shader-viewer-v2-highlight-settings-copy">
            <p class="shader-viewer-v2-highlight-settings-row-title">${text("layout.highlightSettings.cacheClear.title")}</p>
            <p class="shader-viewer-v2-highlight-settings-row-description">${text("layout.highlightSettings.cacheClear.description")}</p>
          </div>
          <button
            type="button"
            class="shader-viewer-v2-btn shader-viewer-v2-btn--subtle"
            data-svv2-highlight-settings-clear-cache
            title="${text("layout.highlightSettings.cacheClear.description")}"
          >
            ${text("layout.highlightSettings.cacheClear.button")}
          </button>
        </div>
        <div class="shader-viewer-v2-highlight-settings-row shader-viewer-v2-highlight-settings-row--action">
          <div class="shader-viewer-v2-highlight-settings-copy">
            <p class="shader-viewer-v2-highlight-settings-row-title">${text("layout.highlightSettings.reset.title")}</p>
            <p class="shader-viewer-v2-highlight-settings-row-description">${text("layout.highlightSettings.reset.description")}</p>
          </div>
          <button
            type="button"
            class="shader-viewer-v2-btn shader-viewer-v2-btn--subtle shader-viewer-v2-btn--danger-subtle"
            data-svv2-highlight-settings-reset-settings
            title="${text("layout.highlightSettings.reset.description")}"
          >
            ${text("layout.highlightSettings.reset.button")}
          </button>
        </div>
        <div class="shader-viewer-v2-highlight-settings-row shader-viewer-v2-highlight-settings-row--action">
          <div class="shader-viewer-v2-highlight-settings-copy">
            <p class="shader-viewer-v2-highlight-settings-row-title">${text("layout.highlightSettings.workspaceReset.title")}</p>
            <p class="shader-viewer-v2-highlight-settings-row-description">${text("layout.highlightSettings.workspaceReset.description")}</p>
          </div>
          <button
            type="button"
            class="shader-viewer-v2-btn shader-viewer-v2-btn--subtle shader-viewer-v2-btn--danger-subtle"
            data-svv2-highlight-settings-reset-workspace
            title="${text("layout.highlightSettings.workspaceReset.description")}"
          >
            ${text("layout.highlightSettings.workspaceReset.button")}
          </button>
        </div>
      </div>
      </div>
      <div class="shader-viewer-v2-highlight-settings-panel" data-svv2-highlight-settings-panel-analyzer hidden>
        <div class="shader-viewer-v2-highlight-settings-reserved">
          <p class="shader-viewer-v2-highlight-settings-row-title">${text("layout.highlightSettings.analyzer.title")}</p>
          <p class="shader-viewer-v2-highlight-settings-row-description">${text("layout.highlightSettings.analyzer.description")}</p>
        </div>
        <div class="shader-viewer-v2-highlight-settings-divider" role="presentation"></div>
        <div class="shader-viewer-v2-highlight-settings-controls">
          <div class="shader-viewer-v2-highlight-settings-copy">
            <p class="shader-viewer-v2-highlight-settings-row-title">${text("layout.highlightSettings.analyzer.host.title")}</p>
            <p class="shader-viewer-v2-highlight-settings-row-description">${text("layout.highlightSettings.analyzer.host.description")}</p>
          </div>
          <select
            class="shader-viewer-v2-mode-select shader-viewer-v2-highlight-settings-preset-select"
            data-svv2-highlight-settings-bridge-host-select
            aria-label="${text("layout.highlightSettings.analyzer.host.title")}"
          ></select>
        </div>
        <div class="shader-viewer-v2-highlight-settings-divider" role="presentation"></div>
        <div class="shader-viewer-v2-highlight-settings-controls">
          <div class="shader-viewer-v2-highlight-settings-copy">
            <p class="shader-viewer-v2-highlight-settings-row-title">${text("layout.highlightSettings.analyzer.program.title")}</p>
            <p class="shader-viewer-v2-highlight-settings-row-description">${text("layout.highlightSettings.analyzer.program.description")}</p>
          </div>
          <select
            class="shader-viewer-v2-mode-select shader-viewer-v2-highlight-settings-preset-select"
            data-svv2-highlight-settings-bridge-program-select
            aria-label="${text("layout.highlightSettings.analyzer.program.title")}"
          ></select>
        </div>
        <div class="shader-viewer-v2-highlight-settings-divider" role="presentation"></div>
        <p class="shader-viewer-v2-highlight-settings-bridge-summary" data-svv2-highlight-settings-bridge-summary>
          ${text("layout.highlightSettings.analyzer.summary.loading")}
        </p>
        <div class="shader-viewer-v2-highlight-settings-divider" role="presentation"></div>
        <section class="shader-viewer-v2-highlight-settings-group shader-viewer-v2-highlight-settings-group--manual" data-svv2-highlight-settings-bridge-manual-group>
          <div class="shader-viewer-v2-highlight-settings-group-head">
            <div class="shader-viewer-v2-highlight-settings-group-head-copy">
              <p class="shader-viewer-v2-highlight-settings-group-title">${text("layout.highlightSettings.analyzer.manual.title")}</p>
              <p class="shader-viewer-v2-highlight-settings-group-description">${text("layout.highlightSettings.analyzer.manual.description")}</p>
            </div>
          </div>
          <div class="shader-viewer-v2-highlight-settings-controls">
            <div class="shader-viewer-v2-highlight-settings-action-row shader-viewer-v2-highlight-settings-action-row--stacked">
              <select
                class="shader-viewer-v2-mode-select shader-viewer-v2-highlight-settings-preset-select"
                data-svv2-highlight-settings-bridge-manual-select
                aria-label="${text("layout.highlightSettings.analyzer.manual.title")}"
              ></select>
              <button type="button" class="shader-viewer-v2-btn shader-viewer-v2-btn--subtle" data-svv2-highlight-settings-bridge-manual-add>
                ${text("layout.highlightSettings.analyzer.manual.add")}
              </button>
            </div>
          </div>
          <div class="shader-viewer-v2-highlight-settings-bridge-list" data-svv2-highlight-settings-bridge-manual-list></div>
        </section>
        <div class="shader-viewer-v2-highlight-settings-divider" role="presentation"></div>
        <section class="shader-viewer-v2-highlight-settings-group shader-viewer-v2-highlight-settings-group--macro">
          <div class="shader-viewer-v2-highlight-settings-group-head">
            <div class="shader-viewer-v2-highlight-settings-group-head-copy">
              <p class="shader-viewer-v2-highlight-settings-group-title">${text("layout.highlightSettings.macros.title")}</p>
              <p class="shader-viewer-v2-highlight-settings-group-description">${text("layout.highlightSettings.macros.description")}</p>
            </div>
          </div>
          <div class="shader-viewer-v2-highlight-settings-subtabs" role="tablist" aria-label="${text("layout.highlightSettings.macros.tabs.aria")}">
            <button
              type="button"
              class="shader-viewer-v2-highlight-settings-subtab is-active"
              data-svv2-highlight-settings-macro-tab-presets
              role="tab"
              aria-selected="true"
            >
              ${text("layout.highlightSettings.macros.tabs.presets")}
            </button>
            <button
              type="button"
              class="shader-viewer-v2-highlight-settings-subtab"
              data-svv2-highlight-settings-macro-tab-individual
              role="tab"
              aria-selected="false"
            >
              ${text("layout.highlightSettings.macros.tabs.individual")}
            </button>
          </div>
          <div class="shader-viewer-v2-highlight-settings-subpanel" data-svv2-highlight-settings-macro-panel-presets>
            <div class="shader-viewer-v2-highlight-settings-controls">
              <div class="shader-viewer-v2-highlight-settings-copy">
                <p class="shader-viewer-v2-highlight-settings-row-title">${text("layout.highlightSettings.presets.title")}</p>
                <p class="shader-viewer-v2-highlight-settings-row-description">${text("layout.highlightSettings.presets.description")}</p>
              </div>
              <div class="shader-viewer-v2-highlight-settings-preset-toolbar">
                <span class="shader-viewer-v2-highlight-settings-preset-label">${text("layout.highlightSettings.presets.currentLabel")}</span>
                <select
                  class="shader-viewer-v2-mode-select shader-viewer-v2-highlight-settings-preset-select"
                  data-svv2-highlight-settings-preset-select
                  aria-label="${text("layout.highlightSettings.presets.currentLabel")}"
                >
                  <option value="lit-default">${text("layout.highlightSettings.presets.currentValue.loading")}</option>
                </select>
              </div>
              <div class="shader-viewer-v2-highlight-settings-action-row">
                <button type="button" class="shader-viewer-v2-btn shader-viewer-v2-btn--subtle" data-svv2-highlight-settings-export>
                  ${text("layout.highlightSettings.actions.export")}
                </button>
                <button type="button" class="shader-viewer-v2-btn shader-viewer-v2-btn--subtle" data-svv2-highlight-settings-import>
                  ${text("layout.highlightSettings.actions.import")}
                </button>
                <input
                  type="file"
                  accept="application/json,.json"
                  hidden
                  data-svv2-highlight-settings-import-input
                />
              </div>
            </div>
          </div>
          <div class="shader-viewer-v2-highlight-settings-subpanel" data-svv2-highlight-settings-macro-panel-individual hidden>
            <div class="shader-viewer-v2-highlight-settings-reserved">
              <p class="shader-viewer-v2-highlight-settings-row-title">${text("layout.highlightSettings.macros.title")}</p>
              <p class="shader-viewer-v2-highlight-settings-row-description">${text("layout.highlightSettings.macros.individual.description")}</p>
              <div class="shader-viewer-v2-files-search shader-viewer-v2-highlight-settings-macro-search">
                <span class="shader-viewer-v2-search-icon" aria-hidden="true">⌕</span>
                <input
                  type="search"
                  class="shader-viewer-v2-search-input"
                  data-svv2-highlight-settings-macro-search
                  placeholder="${text("layout.highlightSettings.macros.search.placeholder")}"
                  aria-label="${text("layout.highlightSettings.macros.search.aria")}"
                  spellcheck="false"
                  autocomplete="off"
                />
              </div>
              <div class="shader-viewer-v2-highlight-settings-macro-sections" data-svv2-highlight-settings-macro-sections></div>
            </div>
          </div>
        </section>
        <div class="shader-viewer-v2-highlight-settings-divider" role="presentation"></div>
        <div class="shader-viewer-v2-highlight-settings-action-row">
          <button type="button" class="shader-viewer-v2-btn shader-viewer-v2-btn--subtle" data-svv2-highlight-settings-bridge-reset>
            ${text("layout.highlightSettings.analyzer.reset")}
          </button>
        </div>
      </div>
    </section>
    <div class="shader-viewer-v2-loading" data-svv2-loading hidden>
      <div class="shader-viewer-v2-loading-stack" data-svv2-loading-stack></div>
    </div>
    <div class="shader-viewer-v2-context-menu" data-svv2-workspace-context hidden aria-label="${text("layout.context.workspace.aria")}"></div>
  `;

  // Keep topbar/workspace controls icon-driven without adding extra UI dependencies.
  mountLayoutIcons(root);

  return {
    shellEl: root.querySelector<HTMLElement>("[data-svv2-shell]")!,
    mainEl: root.querySelector<HTMLElement>("[data-svv2-main]")!,
    filesPanelEl: root.querySelector<HTMLElement>("[data-svv2-files-panel]")!,
    outlinePanelEl: root.querySelector<HTMLElement>("[data-svv2-outline-panel]")!,
    tabStripEl: root.querySelector<HTMLElement>("[data-svv2-tab-strip]")!,
    featureNavEl: root.querySelector<HTMLElement>("[data-svv2-feature-nav]")!,
    topbarCounterEl: root.querySelector<HTMLElement>("[data-svv2-topbar-counter]")!,
    languageLabelEl: root.querySelector<HTMLElement>("[data-svv2-language-label]")!,
    languageSelectEl: root.querySelector<HTMLSelectElement>("[data-svv2-language-select]")!,
    codePageEl: root.querySelector<HTMLElement>("[data-svv2-page-code]")!,
    indexPageEl: root.querySelector<HTMLElement>("[data-svv2-page-index]")!,
    indexTitleEl: root.querySelector<HTMLElement>("[data-svv2-index-title]")!,
    indexDescriptionEl: root.querySelector<HTMLElement>("[data-svv2-index-description]")!,
    indexSearchInputEl: root.querySelector<HTMLInputElement>("[data-svv2-index-search]")!,
    indexKindSelectEl: root.querySelector<HTMLSelectElement>("[data-svv2-index-kind]")!,
    indexSummaryEl: root.querySelector<HTMLElement>("[data-svv2-index-summary]")!,
    indexListEl: root.querySelector<HTMLElement>("[data-svv2-index-list]")!,
    indexEmptyEl: root.querySelector<HTMLElement>("[data-svv2-index-empty]")!,
    graphPageEl: root.querySelector<HTMLElement>("[data-svv2-page-graph]")!,
    graphRootEl: root.querySelector<HTMLElement>("[data-svv2-graph-root]")!,
    docsPageEl: root.querySelector<HTMLElement>("[data-svv2-page-docs]")!,
    docsLayoutEl: root.querySelector<HTMLElement>("[data-svv2-docs-layout]")!,
    docsContentEl: root.querySelector<HTMLElement>("[data-svv2-docs-content]")!,
    docsTocEl: root.querySelector<HTMLElement>("[data-svv2-docs-toc]")!,
    docsTocListEl: root.querySelector<HTMLElement>("[data-svv2-docs-toc-list]")!,
    docsLightboxEl: root.querySelector<HTMLElement>("[data-svv2-docs-lightbox]")!,
    docsLightboxImageEl: root.querySelector<HTMLImageElement>("[data-svv2-docs-lightbox-image]")!,
    docsLightboxCaptionEl: root.querySelector<HTMLElement>("[data-svv2-docs-lightbox-caption]")!,
    docsLightboxCloseEl: root.querySelector<HTMLButtonElement>("[data-svv2-docs-lightbox-close]")!,
    symbolsPageEl: root.querySelector<HTMLElement>("[data-svv2-page-symbols]")!,
    shortcutsPageEl: root.querySelector<HTMLElement>("[data-svv2-page-shortcuts]")!,
    symbolsSummaryEl: root.querySelector<HTMLElement>("[data-svv2-symbols-summary]")!,
    symbolsDetailEl: root.querySelector<HTMLElement>("[data-svv2-symbols-detail]")!,
    filesTitleEl: root.querySelector<HTMLElement>("[data-svv2-files-title]")!,
    filesSubtitleEl: root.querySelector<HTMLElement>("[data-svv2-files-subtitle]")!,
    filesSelectionSummaryEl: root.querySelector<HTMLElement>("[data-svv2-files-selection]")!,
    filesActionsEl: root.querySelector<HTMLElement>("[data-svv2-files-actions]")!,
    filesCreateFolderEl: root.querySelector<HTMLButtonElement>("[data-svv2-create-folder]")!,
    filesCreateFileEl: root.querySelector<HTMLButtonElement>("[data-svv2-create-file]")!,
    filesLoadZipEl: root.querySelector<HTMLButtonElement>("[data-svv2-load-zip]")!,
    filesExportZipEl: root.querySelector<HTMLButtonElement>("[data-svv2-export-zip]")!,
    filesZipInputEl: root.querySelector<HTMLInputElement>("[data-svv2-zip-input]")!,
    filesToggleButtonEl: root.querySelector<HTMLButtonElement>("[data-svv2-files-toggle]")!,
    outlineToggleButtonEl: root.querySelector<HTMLButtonElement>("[data-svv2-outline-toggle]")!,
    filesSearchInputEl: root.querySelector<HTMLInputElement>("[data-svv2-files-search]")!,
    filesListEl: root.querySelector<HTMLElement>("[data-svv2-files-list]")!,
    filesEmptyEl: root.querySelector<HTMLElement>("[data-svv2-files-empty]")!,
    outlineListEl: root.querySelector<HTMLElement>("[data-svv2-outline-list]")!,
    symbolLoadIndicatorEl: root.querySelector<HTMLElement>("[data-svv2-symbol-load]")!,
    symbolRetryButtonEl: root.querySelector<HTMLButtonElement>("[data-svv2-symbol-retry]")!,
    toolbarStatusEl: root.querySelector<HTMLElement>("[data-svv2-status]")!,
    navBackEl: root.querySelector<HTMLButtonElement>("[data-svv2-nav-back]")!,
    navForwardEl: root.querySelector<HTMLButtonElement>("[data-svv2-nav-forward]")!,
    modeSelectEl: root.querySelector<HTMLSelectElement>("[data-svv2-mode-select]")!,
    exportButtonEl: root.querySelector<HTMLButtonElement>("[data-svv2-export]")!,
    shareButtonEl: root.querySelector<HTMLButtonElement>("[data-svv2-share]")!,
    highlightSettingsButtonEl: root.querySelector<HTMLButtonElement>("[data-svv2-highlight-settings-button]")!,
    highlightSettingsPopoverEl: root.querySelector<HTMLElement>("[data-svv2-highlight-settings-popover]")!,
    highlightSettingsCloseEl: root.querySelector<HTMLButtonElement>("[data-svv2-highlight-settings-close]")!,
    highlightSettingsTabGeneralEl: root.querySelector<HTMLButtonElement>("[data-svv2-highlight-settings-tab-general]")!,
    highlightSettingsTabAnalyzerEl: root.querySelector<HTMLButtonElement>("[data-svv2-highlight-settings-tab-analyzer]")!,
    highlightSettingsPanelGeneralEl: root.querySelector<HTMLElement>("[data-svv2-highlight-settings-panel-general]")!,
    highlightSettingsPanelAnalyzerEl: root.querySelector<HTMLElement>("[data-svv2-highlight-settings-panel-analyzer]")!,
    highlightSettingsGroupToggleEl: root.querySelector<HTMLButtonElement>("[data-svv2-highlight-settings-group-toggle]")!,
    highlightSettingsGroupToggleStateEl: root.querySelector<HTMLElement>("[data-svv2-highlight-settings-group-toggle-state]")!,
    highlightSettingsToggleEl: root.querySelector<HTMLButtonElement>("[data-svv2-highlight-settings-toggle]")!,
    highlightSettingsToggleStateEl: root.querySelector<HTMLElement>("[data-svv2-highlight-settings-toggle-state]")!,
    highlightSettingsBackgroundPrepToggleEl: root.querySelector<HTMLButtonElement>("[data-svv2-highlight-settings-background-toggle]")!,
    highlightSettingsBackgroundPrepToggleStateEl: root.querySelector<HTMLElement>("[data-svv2-highlight-settings-background-toggle-state]")!,
    highlightSettingsRangeToggleEl: root.querySelector<HTMLButtonElement>("[data-svv2-highlight-settings-range-toggle]")!,
    highlightSettingsRangeToggleStateEl: root.querySelector<HTMLElement>("[data-svv2-highlight-settings-range-toggle-state]")!,
    highlightSettingsClearSymbolCacheEl: root.querySelector<HTMLButtonElement>("[data-svv2-highlight-settings-clear-symbol-cache]")!,
    highlightSettingsClearCacheEl: root.querySelector<HTMLButtonElement>("[data-svv2-highlight-settings-clear-cache]")!,
    highlightSettingsResetSettingsEl: root.querySelector<HTMLButtonElement>("[data-svv2-highlight-settings-reset-settings]")!,
    highlightSettingsResetWorkspaceEl: root.querySelector<HTMLButtonElement>("[data-svv2-highlight-settings-reset-workspace]")!,
    highlightSettingsPresetSelectEl: root.querySelector<HTMLSelectElement>("[data-svv2-highlight-settings-preset-select]")!,
    highlightSettingsExportEl: root.querySelector<HTMLButtonElement>("[data-svv2-highlight-settings-export]")!,
    highlightSettingsImportEl: root.querySelector<HTMLButtonElement>("[data-svv2-highlight-settings-import]")!,
    highlightSettingsImportInputEl: root.querySelector<HTMLInputElement>("[data-svv2-highlight-settings-import-input]")!,
    highlightSettingsMacroSectionsEl: root.querySelector<HTMLElement>("[data-svv2-highlight-settings-macro-sections]")!,
    highlightSettingsMacroSearchInputEl: root.querySelector<HTMLInputElement>("[data-svv2-highlight-settings-macro-search]")!,
    highlightSettingsBridgeSummaryEl: root.querySelector<HTMLElement>("[data-svv2-highlight-settings-bridge-summary]")!,
    highlightSettingsBridgeHostSelectEl: root.querySelector<HTMLSelectElement>("[data-svv2-highlight-settings-bridge-host-select]")!,
    highlightSettingsBridgeProgramSelectEl: root.querySelector<HTMLSelectElement>("[data-svv2-highlight-settings-bridge-program-select]")!,
    highlightSettingsBridgeManualSelectEl: root.querySelector<HTMLSelectElement>("[data-svv2-highlight-settings-bridge-manual-select]")!,
    highlightSettingsBridgeManualAddEl: root.querySelector<HTMLButtonElement>("[data-svv2-highlight-settings-bridge-manual-add]")!,
    highlightSettingsBridgeManualListEl: root.querySelector<HTMLElement>("[data-svv2-highlight-settings-bridge-manual-list]")!,
    highlightSettingsMacroTabPresetsEl: root.querySelector<HTMLButtonElement>("[data-svv2-highlight-settings-macro-tab-presets]")!,
    highlightSettingsMacroTabIndividualEl: root.querySelector<HTMLButtonElement>("[data-svv2-highlight-settings-macro-tab-individual]")!,
    highlightSettingsMacroPanelPresetsEl: root.querySelector<HTMLElement>("[data-svv2-highlight-settings-macro-panel-presets]")!,
    highlightSettingsMacroPanelIndividualEl: root.querySelector<HTMLElement>("[data-svv2-highlight-settings-macro-panel-individual]")!,
    highlightSettingsBridgeResetEl: root.querySelector<HTMLButtonElement>("[data-svv2-highlight-settings-bridge-reset]")!,
    editorEl: root.querySelector<HTMLElement>("[data-svv2-editor]")!,
    quickStartEl: root.querySelector<HTMLElement>("[data-svv2-quick-start]")!,
    zoomOutEl: root.querySelector<HTMLButtonElement>("[data-svv2-zoom-out]")!,
    zoomInEl: root.querySelector<HTMLButtonElement>("[data-svv2-zoom-in]")!,
    zoomResetEl: root.querySelector<HTMLButtonElement>("[data-svv2-zoom-reset]")!,
    zoomValueEl: root.querySelector<HTMLElement>("[data-svv2-zoom-value]")!,
    loadingEl: root.querySelector<HTMLElement>("[data-svv2-loading]")!,
    loadingStackEl: root.querySelector<HTMLElement>("[data-svv2-loading-stack]")!,
    workspaceContextMenuEl: root.querySelector<HTMLElement>("[data-svv2-workspace-context]")!,
  };
}
