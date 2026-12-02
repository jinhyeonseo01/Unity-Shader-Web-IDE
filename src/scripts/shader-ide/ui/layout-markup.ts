import type { ViewerTextKey, ViewerTextParams } from "../i18n-types";

type LayoutText = (key: ViewerTextKey, params?: ViewerTextParams) => string;

export function renderViewerLayoutMarkup(
  text: LayoutText,
  highlightSettingsPopoverId: string,
): string {
  return `
    <header class="shader-ide-topbar">
      <nav class="shader-ide-feature-nav shader-ide-feature-nav--global" data-ide-feature-nav aria-label="${text("layout.featureNav.aria")}"></nav>
      <div class="shader-ide-topbar-right">
        <span class="shader-ide-topbar-counter" data-ide-topbar-counter>total: - today: -</span>
        <div class="shader-ide-language-picker" data-ide-language-label>
          <span class="shader-ide-language-icon-slot" data-ide-icon-language aria-hidden="true"></span>
          <span class="shader-ide-language-label-text">${text("language.label")}</span>
          <select
            class="shader-ide-language-select"
            data-ide-language-select
            aria-label="${text("language.label")}"
          ></select>
        </div>
        <a
          class="shader-ide-github-link"
          href="https://github.com/jinhyeonseo01"
          target="_blank"
          rel="noopener noreferrer"
          title="${text("topbar.github.title")}"
          aria-label="${text("topbar.github.aria")}"
        >
          <span class="shader-ide-github-icon-slot" data-ide-icon-github aria-hidden="true"></span>
          <span class="shader-ide-github-label">${text("topbar.github.label")}</span>
          <span class="shader-ide-github-external-slot" data-ide-icon-external aria-hidden="true"></span>
        </a>
      </div>
    </header>
    <div class="shader-ide-shell" data-ide-shell>
      <!-- Side rail and slot (2026-12-01, ui/side-views.ts): the views register
           their buttons (panels first, then tools); one view shows in the slot. -->
      <nav class="shader-ide-side-rail" data-ide-side-rail aria-label="${text("layout.sideRail.aria")}"></nav>
      <div class="shader-ide-side-slot" data-ide-side-slot>
      <aside class="shader-ide-panel shader-ide-files" id="ide-files-panel" data-ide-files-panel>
        <div class="shader-ide-panel-head">
          <div class="shader-ide-panel-head-left">
            <span class="shader-ide-panel-title" data-ide-files-title>${text("layout.files.title")}</span>
            <span class="shader-ide-panel-subtitle" data-ide-files-subtitle>${text("layout.files.subtitle.generated")}</span>
          </div>
          <div class="shader-ide-panel-head-right">
            <span class="shader-ide-files-selection-summary" data-ide-files-selection hidden>${text("layout.files.selection.default")}</span>
            <div class="shader-ide-panel-actions" data-ide-files-actions hidden>
              <button
                type="button"
                class="shader-ide-icon-btn shader-ide-icon-btn--workspace"
                data-ide-create-folder
                title="${text("layout.workspaceAction.createFolder.title")}"
                aria-label="${text("layout.workspaceAction.createFolder.aria")}"
              >
                <span class="shader-ide-icon-slot" data-ide-icon-create-folder></span>
              </button>
              <button
                type="button"
                class="shader-ide-icon-btn shader-ide-icon-btn--workspace"
                data-ide-create-file
                title="${text("layout.workspaceAction.createFile.title")}"
                aria-label="${text("layout.workspaceAction.createFile.aria")}"
              >
                <span class="shader-ide-icon-slot" data-ide-icon-create-file></span>
              </button>
              <button
                type="button"
                class="shader-ide-icon-btn shader-ide-icon-btn--workspace"
                data-ide-load-zip
                title="${text("layout.workspaceAction.loadZip.title")}"
                aria-label="${text("layout.workspaceAction.loadZip.aria")}"
              >
                <span class="shader-ide-icon-slot" data-ide-icon-load-zip></span>
              </button>
              <button
                type="button"
                class="shader-ide-icon-btn shader-ide-icon-btn--workspace"
                data-ide-export-zip
                title="${text("layout.workspaceAction.exportZip.title")}"
                aria-label="${text("layout.workspaceAction.exportZip.aria")}"
              >
                <span class="shader-ide-icon-slot" data-ide-icon-export-zip></span>
              </button>
              <input type="file" accept=".zip,application/zip" hidden data-ide-zip-input />
            </div>
          </div>
          <div class="shader-ide-workspace-switcher" data-ide-files-workspace-switcher hidden>
            <div class="shader-ide-workspace-switcher-row">
              <select
                class="shader-ide-mode-select shader-ide-workspace-select"
                data-ide-files-workspace-select
                aria-label="${text("layout.workspaceSwitcher.aria")}"
              ></select>
              <div class="shader-ide-workspace-switcher-actions" data-ide-files-workspace-actions>
                <button
                  type="button"
                  class="shader-ide-icon-btn shader-ide-icon-btn--workspace"
                  data-ide-workspace-menu
                  title="${text("layout.workspaceSwitcher.menu.title")}"
                  aria-label="${text("layout.workspaceSwitcher.menu.title")}"
                  aria-haspopup="menu"
                >
                  <span class="shader-ide-icon-slot" data-ide-icon-workspace-menu></span>
                </button>
              </div>
            </div>
          </div>
        </div>
        <div class="shader-ide-files-search">
          <span class="shader-ide-search-icon" aria-hidden="true">⌕</span>
          <input
            type="search"
            class="shader-ide-search-input"
            data-ide-files-search
            placeholder="${text("layout.files.search.generated")}"
            spellcheck="false"
            autocomplete="off"
          />
          <button
            type="button"
            class="shader-ide-files-filter-toggle"
            data-ide-files-filter-toggle
            aria-expanded="false"
            aria-controls="ide-files-filters"
            title="${text("files.filter.toggle")}"
            aria-label="${text("files.filter.toggle")}"
            hidden
          >
            <span class="shader-ide-icon-slot" data-ide-icon-files-filter aria-hidden="true"></span>
            <span class="shader-ide-files-filter-badge" data-ide-files-filter-badge hidden></span>
          </button>
        </div>
        <div class="shader-ide-files-filters" id="ide-files-filters" data-ide-files-filters hidden></div>
        <div class="shader-ide-list" data-ide-files-list></div>
        <p class="shader-ide-empty" data-ide-files-empty hidden>${text("layout.files.empty.generated")}</p>
      </aside>
      <aside class="shader-ide-panel shader-ide-outline" id="ide-outline-panel" data-ide-outline-panel>
        <!-- Same head as the Files panel: title + subtitle. The toggle is on the left rail. -->
        <div class="shader-ide-panel-head">
          <div class="shader-ide-panel-head-left">
            <span class="shader-ide-panel-title">${text("layout.outline.title")}</span>
            <span class="shader-ide-panel-subtitle">${text("layout.outline.subtitle")}</span>
          </div>
        </div>
        <div class="shader-ide-list" data-ide-outline-list></div>
      </aside>
        <!-- Tool views share this host: the open tool's part of the settings
             dialog moves into the body (bootstrap/highlight-preprocess-ui.ts). -->
        <aside class="shader-ide-panel shader-ide-tool-view shader-ide-analyzer" id="ide-tool-panel" data-ide-tool-host hidden>
          <div class="shader-ide-panel-head">
            <div class="shader-ide-panel-head-left">
              <span class="shader-ide-panel-title" data-ide-tool-title>${text("layout.analyzerPanel.title")}</span>
              <span class="shader-ide-panel-subtitle" data-ide-tool-subtitle>${text("layout.analyzerPanel.subtitle")}</span>
            </div>
          </div>
          <p class="shader-ide-tool-note" data-ide-tool-note hidden>${text("layout.toolPanel.inDialog")}</p>
          <div class="shader-ide-analyzer-body" data-ide-tool-body></div>
        </aside>
      </div>
      <section class="shader-ide-main" data-ide-main>
        <header class="shader-ide-toolbar">
          <div class="shader-ide-toolbar-left">
            <!-- Icon buttons; the name is in aria-label and the tooltip (title). -->
            <button type="button" class="shader-ide-btn shader-ide-btn--toolbar-icon" data-ide-nav-back title="${text("layout.toolbar.back.title")}" aria-label="${text("layout.toolbar.back")}"><span class="shader-ide-icon-slot" data-ide-icon-nav-back aria-hidden="true"></span></button>
            <button type="button" class="shader-ide-btn shader-ide-btn--toolbar-icon" data-ide-nav-forward title="${text("layout.toolbar.forward.title")}" aria-label="${text("layout.toolbar.forward")}"><span class="shader-ide-icon-slot" data-ide-icon-nav-forward aria-hidden="true"></span></button>
            <select
              class="shader-ide-mode-select"
              data-ide-mode-select
              aria-label="${text("layout.toolbar.mode.view")}"
            >
              <option value="view">${text("editor.mode.view")}</option>
              <option value="edit">${text("editor.mode.edit")}</option>
            </select>
            <button type="button" class="shader-ide-btn shader-ide-btn--toolbar-icon" data-ide-export aria-label="${text("layout.toolbar.export")}"><span class="shader-ide-icon-slot" data-ide-icon-export aria-hidden="true"></span></button>
            <button type="button" class="shader-ide-btn shader-ide-btn--toolbar-icon" data-ide-share aria-label="${text("layout.toolbar.share")}"><span class="shader-ide-icon-slot" data-ide-icon-share aria-hidden="true"></span></button>
            <button type="button" class="shader-ide-btn shader-ide-btn--toolbar-icon" data-ide-embed aria-label="${text("layout.toolbar.embed")}"><span class="shader-ide-icon-slot" data-ide-icon-embed aria-hidden="true"></span></button>
          </div>
          <div class="shader-ide-toolbar-right">
            <span class="shader-ide-symbol-load-indicator" data-ide-symbol-load hidden>
              ${text("layout.symbols.loading")}
            </span>
            <button
              type="button"
              class="shader-ide-btn shader-ide-symbol-retry"
              data-ide-symbol-retry
              title="${text("status.symbol.retry.button.title")}"
              hidden
            >
              ${text("status.symbol.retry.button.label")}
            </button>
            <span class="shader-ide-activity" data-ide-activity role="status" aria-live="polite" hidden>
              <span class="shader-ide-activity-bar" data-ide-activity-bar hidden></span>
              <span class="shader-ide-activity-label" data-ide-activity-label></span>
              <button type="button" class="shader-ide-btn shader-ide-activity-action" data-ide-activity-action hidden></button>
            </span>
            <p class="shader-ide-status" data-ide-status>${text("layout.status.ready")}</p>
            <button
              type="button"
              class="shader-ide-btn shader-ide-btn--subtle shader-ide-highlight-settings-button"
              data-ide-highlight-settings-button
              title="${text("layout.highlightSettings.button.title")}"
              aria-label="${text("layout.highlightSettings.button.aria")}"
              aria-haspopup="dialog"
              aria-controls="${highlightSettingsPopoverId}"
              aria-expanded="false"
            >
              <span class="shader-ide-icon-slot shader-ide-icon-slot--inline" data-ide-icon-highlight-settings></span>
              <span>${text("layout.highlightSettings.button.label")}</span>
            </button>
          </div>
        </header>
        <div class="shader-ide-tabs" data-ide-tab-strip></div>
        <div class="shader-ide-workbench">
          <div class="shader-ide-loading" data-ide-loading hidden>
            <div class="shader-ide-loading-stack" data-ide-loading-stack></div>
          </div>
          <div class="shader-ide-pages">
            <section class="shader-ide-page is-active" data-ide-page-code>
              <div class="shader-ide-editor" data-ide-editor></div>
              <section class="shader-ide-quick-start" data-ide-quick-start hidden></section>
            </section>
            <section class="shader-ide-page shader-ide-index-page" data-ide-page-index>
              <div class="shader-ide-index-shell">
                <header class="shader-ide-index-header">
                  <h2 class="shader-ide-info-title shader-ide-index-title" data-ide-index-title>${text("index.title")}</h2>
                  <p class="shader-ide-info-text shader-ide-index-description" data-ide-index-description>${text("index.description")}</p>
                </header>
                <div class="shader-ide-index-controls">
                  <div class="shader-ide-files-search shader-ide-files-search--index">
                    <span class="shader-ide-search-icon" aria-hidden="true">⌕</span>
                    <input
                      type="search"
                      class="shader-ide-search-input"
                      data-ide-index-search
                      placeholder="${text("index.search.placeholder")}"
                      spellcheck="false"
                      autocomplete="off"
                    />
                  </div>
                  <select class="shader-ide-mode-select shader-ide-index-kind-select" data-ide-index-kind aria-label="${text("index.kind.all")}"></select>
                </div>
                <div class="shader-ide-index-filters" data-ide-index-filters></div>
                <p class="shader-ide-info-text shader-ide-index-summary" data-ide-index-summary>${text("index.summary.loading")}</p>
                <div class="shader-ide-index-list" data-ide-index-list></div>
                <p class="shader-ide-empty shader-ide-index-empty" data-ide-index-empty hidden>${text("index.empty.loading")}</p>
              </div>
            </section>
            <section class="shader-ide-page shader-ide-graph-page" data-ide-page-graph>
              <div class="shader-refgraph-root shader-ide-graph-root" data-ide-graph-root></div>
            </section>
            <section class="shader-ide-page shader-ide-docs-page" data-ide-page-docs>
              <div class="shader-ide-docs-layout" data-ide-docs-layout>
                <article class="shader-ide-docs-content markdown-body" data-ide-docs-content></article>
                <aside class="shader-ide-docs-toc" data-ide-docs-toc hidden>
                  <p class="shader-ide-docs-toc-title">${text("docs.toc.title")}</p>
                  <nav
                    class="shader-ide-docs-toc-list"
                    data-ide-docs-toc-list
                    aria-label="${text("docs.toc.title")}"
                  ></nav>
                </aside>
              </div>
            </section>
            <div class="shader-ide-docs-lightbox" data-ide-docs-lightbox hidden aria-hidden="true">
              <button
                type="button"
                class="shader-ide-docs-lightbox-close"
                data-ide-docs-lightbox-close
                aria-label="${text("layout.highlightSettings.close.aria")}"
              >
                ×
              </button>
              <figure class="shader-ide-docs-lightbox-figure">
                <img class="shader-ide-docs-lightbox-image" data-ide-docs-lightbox-image alt="" />
                <figcaption class="shader-ide-docs-lightbox-caption" data-ide-docs-lightbox-caption hidden></figcaption>
              </figure>
            </div>
            <section class="shader-ide-page shader-ide-info-page" data-ide-page-symbols>
              <h2 class="shader-ide-info-title">${text("layout.symbols.title")}</h2>
              <p class="shader-ide-info-text" data-ide-symbols-summary>${text("layout.symbols.summary.loading")}</p>
              <p class="shader-ide-info-text" data-ide-symbols-detail>${text("layout.symbols.detail.loading")}</p>
            </section>
            <section class="shader-ide-page shader-ide-info-page" data-ide-page-shortcuts>
              <h2 class="shader-ide-info-title">${text("layout.shortcuts.title")}</h2>
              <ul class="shader-ide-shortcut-list">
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
        <footer class="shader-ide-footer">
          <div class="shader-ide-zoom" role="group" aria-label="${text("layout.zoom.aria")}">
            <button type="button" class="shader-ide-zoom-btn" data-ide-zoom-out aria-label="${text("layout.zoom.out.aria")}" title="${text("layout.zoom.out.aria")}"><span class="shader-ide-icon-slot" data-ide-icon-zoom-out aria-hidden="true"></span></button>
            <button
              type="button"
              class="shader-ide-zoom-value"
              data-ide-zoom-reset
              title="${text("layout.zoom.reset.title")}"
              aria-label="${text("layout.zoom.reset.aria")}"
            >
              <span data-ide-zoom-value>100%</span>
            </button>
            <button type="button" class="shader-ide-zoom-btn" data-ide-zoom-in aria-label="${text("layout.zoom.in.aria")}" title="${text("layout.zoom.in.aria")}"><span class="shader-ide-icon-slot" data-ide-icon-zoom-in aria-hidden="true"></span></button>
          </div>
        </footer>
      </section>
    </div>
    <section
      class="shader-ide-highlight-settings-popover"
      id="${highlightSettingsPopoverId}"
      data-ide-highlight-settings-popover
      role="dialog"
      aria-label="${text("layout.highlightSettings.title")}"
      hidden
    >
      <div class="shader-ide-highlight-settings-popover-head">
        <div class="shader-ide-highlight-settings-popover-head-copy">
          <p class="shader-ide-highlight-settings-title">${text("layout.highlightSettings.title")}</p>
          <p class="shader-ide-highlight-settings-description">${text("layout.highlightSettings.description")}</p>
        </div>
        <button
          type="button"
          class="shader-ide-icon-btn shader-ide-highlight-settings-close"
          data-ide-highlight-settings-close
          title="${text("layout.highlightSettings.close.title")}"
          aria-label="${text("layout.highlightSettings.close.aria")}"
        >
          <span class="shader-ide-icon-slot shader-ide-icon-slot--inline" data-ide-icon-highlight-settings-close></span>
        </button>
      </div>
      <div class="shader-ide-highlight-settings-tabs" role="tablist" aria-label="${text("layout.highlightSettings.tabs.aria")}">
        <button
          type="button"
          class="shader-ide-highlight-settings-tab is-active"
          data-ide-highlight-settings-tab-analyzer
          role="tab"
          aria-selected="true"
        >
          ${text("layout.highlightSettings.tabs.analyzer")}
        </button>
        <button
          type="button"
          class="shader-ide-highlight-settings-tab"
          data-ide-highlight-settings-tab-general
          role="tab"
          aria-selected="false"
        >
          ${text("layout.highlightSettings.tabs.general")}
        </button>
      </div>
      <div class="shader-ide-highlight-settings-panel shader-ide-highlight-settings-panel--general" data-ide-highlight-settings-panel-general>
      <section class="shader-ide-highlight-settings-group">
        <div class="shader-ide-highlight-settings-group-children">
          <div class="shader-ide-highlight-settings-row shader-ide-highlight-settings-row--nested">
            <div class="shader-ide-highlight-settings-copy">
              <p class="shader-ide-highlight-settings-row-title">${text("layout.highlightSettings.inactiveRange.title")}</p>
              <p class="shader-ide-highlight-settings-row-description">${text("layout.highlightSettings.inactiveRange.description")}</p>
            </div>
            <button
              type="button"
              class="shader-ide-switch"
              data-ide-highlight-settings-range-toggle
              aria-label="${text("layout.highlightSettings.inactiveRange.aria")}"
              aria-pressed="false"
            >
              <span class="shader-ide-switch-track">
                <span class="shader-ide-switch-thumb"></span>
              </span>
              <span class="shader-ide-switch-label" data-ide-highlight-settings-range-toggle-state>${text("layout.highlightSettings.state.off")}</span>
            </button>
          </div>
        </div>
      </section>
      <div class="shader-ide-highlight-settings-maintenance">
        <div class="shader-ide-highlight-settings-row shader-ide-highlight-settings-row--action">
          <div class="shader-ide-highlight-settings-copy">
            <p class="shader-ide-highlight-settings-row-title">${text("layout.highlightSettings.recentHistory.title")}</p>
            <p class="shader-ide-highlight-settings-row-description">${text("layout.highlightSettings.recentHistory.description")}</p>
          </div>
          <button
            type="button"
            class="shader-ide-btn shader-ide-btn--subtle"
            data-ide-highlight-settings-clear-recent-history
            title="${text("layout.highlightSettings.recentHistory.description")}"
          >
            ${text("layout.highlightSettings.recentHistory.button")}
          </button>
        </div>
        <div class="shader-ide-highlight-settings-row shader-ide-highlight-settings-row--action">
          <div class="shader-ide-highlight-settings-copy">
            <p class="shader-ide-highlight-settings-row-title">${text("layout.highlightSettings.reset.title")}</p>
            <p class="shader-ide-highlight-settings-row-description">${text("layout.highlightSettings.reset.description")}</p>
          </div>
          <button
            type="button"
            class="shader-ide-btn shader-ide-btn--subtle shader-ide-btn--danger-subtle"
            data-ide-highlight-settings-reset-settings
            title="${text("layout.highlightSettings.reset.description")}"
          >
            ${text("layout.highlightSettings.reset.button")}
          </button>
        </div>
        <div class="shader-ide-highlight-settings-row shader-ide-highlight-settings-row--action">
          <div class="shader-ide-highlight-settings-copy">
            <p class="shader-ide-highlight-settings-row-title">${text("layout.highlightSettings.workspaceReset.title")}</p>
            <p class="shader-ide-highlight-settings-row-description">${text("layout.highlightSettings.workspaceReset.description")}</p>
          </div>
          <button
            type="button"
            class="shader-ide-btn shader-ide-btn--subtle shader-ide-btn--danger-subtle"
            data-ide-highlight-settings-reset-workspace
            title="${text("layout.highlightSettings.workspaceReset.description")}"
          >
            ${text("layout.highlightSettings.workspaceReset.button")}
          </button>
        </div>
        <div class="shader-ide-highlight-settings-divider" role="presentation"></div>
        <div class="shader-ide-highlight-settings-reserved">
          <p class="shader-ide-highlight-settings-row-title">${text("layout.highlightSettings.debug.title")}</p>
          <p class="shader-ide-highlight-settings-row-description">${text("layout.highlightSettings.debug.description")}</p>
        </div>
        <div class="shader-ide-highlight-settings-row shader-ide-highlight-settings-row--action">
          <div class="shader-ide-highlight-settings-copy">
            <p class="shader-ide-highlight-settings-row-title">${text("layout.highlightSettings.debug.runtimeTrace.title")}</p>
            <p class="shader-ide-highlight-settings-row-description">${text("layout.highlightSettings.debug.runtimeTrace.description")}</p>
          </div>
          <button
            type="button"
            class="shader-ide-switch"
            data-ide-highlight-settings-runtime-trace-toggle
            aria-label="${text("layout.highlightSettings.debug.runtimeTrace.aria")}"
            aria-pressed="false"
          >
            <span class="shader-ide-switch-track">
              <span class="shader-ide-switch-thumb"></span>
            </span>
            <span class="shader-ide-switch-label" data-ide-highlight-settings-runtime-trace-toggle-state>${text("layout.highlightSettings.state.off")}</span>
          </button>
        </div>
      </div>
      </div>
      <div class="shader-ide-highlight-settings-panel" data-ide-highlight-settings-panel-analyzer hidden>
        <div class="shader-ide-highlight-settings-reserved">
          <p class="shader-ide-highlight-settings-row-title">${text("layout.highlightSettings.analyzer.title")}</p>
          <p class="shader-ide-highlight-settings-row-description">${text("layout.highlightSettings.analyzer.description")}</p>
        </div>
        <div class="shader-ide-highlight-settings-divider" role="presentation"></div>
        <div class="shader-ide-highlight-settings-controls">
          <div class="shader-ide-highlight-settings-copy">
            <p class="shader-ide-highlight-settings-row-title">${text("layout.highlightSettings.analyzer.host.title")}</p>
            <p class="shader-ide-highlight-settings-row-description">${text("layout.highlightSettings.analyzer.host.description")}</p>
          </div>
          <select
            class="shader-ide-mode-select shader-ide-highlight-settings-preset-select"
            data-ide-highlight-settings-bridge-host-select
            aria-label="${text("layout.highlightSettings.analyzer.host.title")}"
          ></select>
        </div>
        <div class="shader-ide-highlight-settings-divider" role="presentation"></div>
        <div class="shader-ide-highlight-settings-controls">
          <div class="shader-ide-highlight-settings-copy">
            <p class="shader-ide-highlight-settings-row-title">${text("layout.highlightSettings.analyzer.program.title")}</p>
            <p class="shader-ide-highlight-settings-row-description">${text("layout.highlightSettings.analyzer.program.description")}</p>
          </div>
          <select
            class="shader-ide-mode-select shader-ide-highlight-settings-preset-select"
            data-ide-highlight-settings-bridge-program-select
            aria-label="${text("layout.highlightSettings.analyzer.program.title")}"
          ></select>
        </div>
        <div class="shader-ide-highlight-settings-divider" role="presentation"></div>
        <p class="shader-ide-highlight-settings-bridge-summary" data-ide-highlight-settings-bridge-summary>
          ${text("layout.highlightSettings.analyzer.summary.loading")}
        </p>
        <div class="shader-ide-highlight-settings-divider" role="presentation"></div>
        <section class="shader-ide-highlight-settings-group shader-ide-highlight-settings-group--macro">
          <div class="shader-ide-highlight-settings-group-head">
            <div class="shader-ide-highlight-settings-group-head-copy">
              <p class="shader-ide-highlight-settings-group-title">${text("layout.highlightSettings.macros.title")}</p>
              <p class="shader-ide-highlight-settings-group-description">${text("layout.highlightSettings.macros.description")}</p>
            </div>
          </div>
          <div class="shader-ide-highlight-settings-subtabs" role="tablist" aria-label="${text("layout.highlightSettings.macros.tabs.aria")}">
            <button
              type="button"
              class="shader-ide-highlight-settings-subtab is-active"
              data-ide-highlight-settings-macro-tab-presets
              role="tab"
              aria-selected="true"
            >
              ${text("layout.highlightSettings.macros.tabs.presets")}
            </button>
            <button
              type="button"
              class="shader-ide-highlight-settings-subtab"
              data-ide-highlight-settings-macro-tab-environment
              role="tab"
              aria-selected="false"
            >
              ${text("layout.highlightSettings.macros.tabs.environment")}
            </button>
            <button
              type="button"
              class="shader-ide-highlight-settings-subtab"
              data-ide-highlight-settings-macro-tab-individual
              role="tab"
              aria-selected="false"
            >
              ${text("layout.highlightSettings.macros.tabs.individual")}
            </button>
          </div>
          <div class="shader-ide-highlight-settings-subpanel" data-ide-highlight-settings-macro-panel-presets>
            <div class="shader-ide-highlight-settings-controls">
              <div class="shader-ide-highlight-settings-copy">
                <p class="shader-ide-highlight-settings-row-title">${text("layout.highlightSettings.presets.title")}</p>
                <p class="shader-ide-highlight-settings-row-description">${text("layout.highlightSettings.presets.description")}</p>
              </div>
              <div class="shader-ide-highlight-settings-preset-toolbar">
                <span class="shader-ide-highlight-settings-preset-label">${text("layout.highlightSettings.presets.currentLabel")}</span>
                <select
                  class="shader-ide-mode-select shader-ide-highlight-settings-preset-select"
                  data-ide-highlight-settings-preset-select
                  aria-label="${text("layout.highlightSettings.presets.currentLabel")}"
                >
                  <option value="lit-default">${text("layout.highlightSettings.presets.currentValue.loading")}</option>
                </select>
              </div>
              <div class="shader-ide-highlight-settings-action-row">
                <button type="button" class="shader-ide-btn shader-ide-btn--subtle" data-ide-highlight-settings-export>
                  ${text("layout.highlightSettings.actions.export")}
                </button>
                <button type="button" class="shader-ide-btn shader-ide-btn--subtle" data-ide-highlight-settings-import>
                  ${text("layout.highlightSettings.actions.import")}
                </button>
                <input
                  type="file"
                  accept="application/json,.json"
                  hidden
                  data-ide-highlight-settings-import-input
                />
              </div>
            </div>
          </div>
          <div class="shader-ide-highlight-settings-subpanel" data-ide-highlight-settings-macro-panel-environment hidden>
            <div class="shader-ide-highlight-settings-reserved">
              <p class="shader-ide-highlight-settings-row-description">${text("layout.highlightSettings.environment.description")}</p>
            </div>
            <div class="shader-ide-rendering-environment" data-ide-rendering-environment></div>
          </div>
          <div class="shader-ide-highlight-settings-subpanel" data-ide-highlight-settings-macro-panel-individual hidden>
            <div class="shader-ide-highlight-settings-reserved">
              <p class="shader-ide-highlight-settings-row-title">${text("layout.highlightSettings.macros.title")}</p>
              <p class="shader-ide-highlight-settings-row-description">${text("layout.highlightSettings.macros.individual.description")}</p>
            </div>
            <div class="shader-ide-files-search shader-ide-highlight-settings-macro-search">
              <span class="shader-ide-search-icon" aria-hidden="true">⌕</span>
              <input
                type="search"
                class="shader-ide-search-input"
                data-ide-highlight-settings-macro-search
                placeholder="${text("layout.highlightSettings.macros.search.placeholder")}"
                aria-label="${text("layout.highlightSettings.macros.search.aria")}"
                spellcheck="false"
                autocomplete="off"
              />
            </div>
            <div class="shader-ide-highlight-settings-macro-sections" data-ide-highlight-settings-macro-sections></div>
            <div data-ide-highlight-settings-macro-saved-custom></div>
          </div>
        </section>
        <div class="shader-ide-highlight-settings-divider" role="presentation"></div>
        <div class="shader-ide-highlight-settings-action-row">
          <button type="button" class="shader-ide-btn shader-ide-btn--subtle" data-ide-highlight-settings-bridge-reset>
            ${text("layout.highlightSettings.analyzer.reset")}
          </button>
        </div>
      </div>
    </section>
    <div
      class="shader-ide-workspace-dialog"
      data-ide-workspace-dialog
      role="dialog"
      aria-modal="true"
      aria-hidden="true"
      aria-label="${text("layout.workspaceDialog.aria")}"
      hidden
    >
      <div class="shader-ide-workspace-dialog-surface" data-ide-workspace-dialog-surface>
        <div class="shader-ide-workspace-dialog-head">
          <div class="shader-ide-workspace-dialog-head-copy">
            <p class="shader-ide-workspace-dialog-title" data-ide-workspace-dialog-title>${text("layout.workspaceDialog.title")}</p>
            <p class="shader-ide-workspace-dialog-description" data-ide-workspace-dialog-description hidden></p>
          </div>
          <button
            type="button"
            class="shader-ide-icon-btn shader-ide-workspace-dialog-close"
            data-ide-workspace-dialog-close
            title="${text("layout.workspaceDialog.close.title")}"
            aria-label="${text("layout.workspaceDialog.close.aria")}"
          >
            <span aria-hidden="true">×</span>
          </button>
        </div>
        <div class="shader-ide-workspace-dialog-body">
          <p class="shader-ide-workspace-dialog-error" data-ide-workspace-dialog-error hidden></p>
          <input
            type="text"
            class="shader-ide-search-input shader-ide-workspace-dialog-input"
            data-ide-workspace-dialog-input
            hidden
            spellcheck="false"
            autocomplete="off"
          />
          <select
            class="shader-ide-mode-select shader-ide-workspace-dialog-select"
            data-ide-workspace-dialog-select
            hidden
          ></select>
        </div>
        <div class="shader-ide-workspace-dialog-actions">
          <button
            type="button"
            class="shader-ide-btn shader-ide-btn--subtle"
            data-ide-workspace-dialog-cancel
          >
            ${text("layout.workspaceDialog.action.cancel")}
          </button>
          <button
            type="button"
            class="shader-ide-btn"
            data-ide-workspace-dialog-submit
          >
            ${text("layout.workspaceDialog.action.ok")}
          </button>
        </div>
      </div>
    </div>
    <div class="shader-ide-context-menu" data-ide-workspace-context hidden aria-label="${text("layout.context.workspace.aria")}"></div>
  `;
}
