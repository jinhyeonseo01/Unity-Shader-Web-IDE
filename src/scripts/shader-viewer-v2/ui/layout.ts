export type ViewerV2Layout = {
  shellEl: HTMLElement;
  filesPanelEl: HTMLElement;
  outlinePanelEl: HTMLElement;
  tabStripEl: HTMLElement;
  featureNavEl: HTMLElement;
  codePageEl: HTMLElement;
  symbolsPageEl: HTMLElement;
  shortcutsPageEl: HTMLElement;
  symbolsSummaryEl: HTMLElement;
  symbolsDetailEl: HTMLElement;
  filesTitleEl: HTMLElement;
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
  toolbarStatusEl: HTMLElement;
  navBackEl: HTMLButtonElement;
  navForwardEl: HTMLButtonElement;
  modeToggleEl: HTMLButtonElement;
  exportButtonEl: HTMLButtonElement;
  editorEl: HTMLElement;
  zoomOutEl: HTMLButtonElement;
  zoomInEl: HTMLButtonElement;
  zoomResetEl: HTMLButtonElement;
  zoomValueEl: HTMLElement;
  loadingEl: HTMLElement;
  loadingTitleEl: HTMLElement;
  loadingDetailEl: HTMLElement;
  workspaceContextMenuEl: HTMLElement;
};

export function mountViewerV2Layout(root: HTMLElement): ViewerV2Layout {
  root.innerHTML = `
    <header class="shader-viewer-v2-topbar">
      <nav class="shader-viewer-v2-feature-nav shader-viewer-v2-feature-nav--global" data-svv2-feature-nav aria-label="Feature pages"></nav>
    </header>
    <div class="shader-viewer-v2-shell" data-svv2-shell>
      <aside class="shader-viewer-v2-panel shader-viewer-v2-files" data-svv2-files-panel>
        <div class="shader-viewer-v2-panel-head">
          <span class="shader-viewer-v2-panel-title" data-svv2-files-title>Files</span>
          <div class="shader-viewer-v2-panel-head-right">
            <span class="shader-viewer-v2-files-selection-summary" data-svv2-files-selection hidden>2 selected</span>
            <div class="shader-viewer-v2-panel-actions" data-svv2-files-actions hidden>
              <button type="button" class="shader-viewer-v2-btn shader-viewer-v2-btn--subtle" data-svv2-create-folder>Create Folder</button>
              <button type="button" class="shader-viewer-v2-btn shader-viewer-v2-btn--subtle" data-svv2-create-file>Create File</button>
              <button type="button" class="shader-viewer-v2-btn shader-viewer-v2-btn--subtle" data-svv2-load-zip>Load ZIP</button>
              <button type="button" class="shader-viewer-v2-btn shader-viewer-v2-btn--subtle" data-svv2-export-zip>Export ZIP</button>
              <input type="file" accept=".zip,application/zip" hidden data-svv2-zip-input />
            </div>
            <button type="button" class="shader-viewer-v2-btn" data-svv2-files-toggle aria-label="Toggle files panel">◀</button>
          </div>
        </div>
        <div class="shader-viewer-v2-files-search">
          <input
            type="search"
            class="shader-viewer-v2-search-input"
            data-svv2-files-search
            placeholder="Search files (.shader / .hlsl / .compute)"
            spellcheck="false"
            autocomplete="off"
          />
        </div>
        <div class="shader-viewer-v2-list" data-svv2-files-list></div>
        <p class="shader-viewer-v2-empty" data-svv2-files-empty hidden>No files matched.</p>
      </aside>
      <aside class="shader-viewer-v2-panel shader-viewer-v2-outline" data-svv2-outline-panel>
        <div class="shader-viewer-v2-panel-head">
          <span class="shader-viewer-v2-panel-title">Outline</span>
          <button type="button" class="shader-viewer-v2-btn" data-svv2-outline-toggle aria-label="Toggle outline panel">▶</button>
        </div>
        <div class="shader-viewer-v2-list" data-svv2-outline-list></div>
      </aside>
      <section class="shader-viewer-v2-main">
        <header class="shader-viewer-v2-toolbar">
          <div class="shader-viewer-v2-toolbar-left">
            <button type="button" class="shader-viewer-v2-btn" data-svv2-nav-back title="Navigate back (Alt+Left)">Back</button>
            <button type="button" class="shader-viewer-v2-btn" data-svv2-nav-forward title="Navigate forward (Alt+Right)">Forward</button>
            <button type="button" class="shader-viewer-v2-btn" data-svv2-mode-toggle>View</button>
            <button type="button" class="shader-viewer-v2-btn" data-svv2-export>Export</button>
          </div>
          <p class="shader-viewer-v2-status" data-svv2-status>Ready.</p>
        </header>
        <div class="shader-viewer-v2-tabs" data-svv2-tab-strip></div>
        <div class="shader-viewer-v2-workbench">
          <div class="shader-viewer-v2-pages">
            <section class="shader-viewer-v2-page is-active" data-svv2-page-code>
              <div class="shader-viewer-v2-editor" data-svv2-editor></div>
            </section>
            <section class="shader-viewer-v2-page shader-viewer-v2-info-page" data-svv2-page-symbols>
              <h2 class="shader-viewer-v2-info-title">Project Symbols</h2>
              <p class="shader-viewer-v2-info-text" data-svv2-symbols-summary>Project symbols are loading in background...</p>
              <p class="shader-viewer-v2-info-text" data-svv2-symbols-detail>Language service merges macro/include/type/value domains after chunk hydration.</p>
            </section>
            <section class="shader-viewer-v2-page shader-viewer-v2-info-page" data-svv2-page-shortcuts>
              <h2 class="shader-viewer-v2-info-title">Shortcuts</h2>
              <ul class="shader-viewer-v2-shortcut-list">
                <li><code>F12</code> / <code>Ctrl(Cmd)+Click</code> definition</li>
                <li><code>Alt+Left/Right</code> navigate back/forward</li>
                <li><code>Ctrl(Cmd)+Space</code> trigger completion</li>
                <li><code>Ctrl(Cmd)+S</code> save session, <code>Ctrl(Cmd)+Shift+S</code> export (file/workspace zip)</li>
                <li><code>Ctrl(Cmd)+W</code> close current tab</li>
                <li><code>Ctrl(Cmd)+Wheel</code> / <code>Ctrl(Cmd)+Plus/Minus</code> zoom</li>
              </ul>
            </section>
          </div>
        </div>
        <footer class="shader-viewer-v2-footer">
          <div class="shader-viewer-v2-zoom" role="group" aria-label="Editor zoom controls">
            <button type="button" class="shader-viewer-v2-icon-btn" data-svv2-zoom-out aria-label="Zoom out">-</button>
            <button
              type="button"
              class="shader-viewer-v2-zoom-value"
              data-svv2-zoom-reset
              title="Reset zoom to 100%"
              aria-label="Reset zoom"
            >
              <span data-svv2-zoom-value>100%</span>
            </button>
            <button type="button" class="shader-viewer-v2-icon-btn" data-svv2-zoom-in aria-label="Zoom in">+</button>
          </div>
        </footer>
      </section>
    </div>
    <div class="shader-viewer-v2-loading" data-svv2-loading hidden>
      <div class="shader-viewer-v2-loading-card">
        <p class="shader-viewer-v2-loading-title" data-svv2-loading-title>Loading...</p>
        <p class="shader-viewer-v2-loading-detail" data-svv2-loading-detail>Preparing project symbols...</p>
      </div>
    </div>
    <div class="shader-viewer-v2-context-menu" data-svv2-workspace-context hidden></div>
  `;

  return {
    shellEl: root.querySelector<HTMLElement>("[data-svv2-shell]")!,
    filesPanelEl: root.querySelector<HTMLElement>("[data-svv2-files-panel]")!,
    outlinePanelEl: root.querySelector<HTMLElement>("[data-svv2-outline-panel]")!,
    tabStripEl: root.querySelector<HTMLElement>("[data-svv2-tab-strip]")!,
    featureNavEl: root.querySelector<HTMLElement>("[data-svv2-feature-nav]")!,
    codePageEl: root.querySelector<HTMLElement>("[data-svv2-page-code]")!,
    symbolsPageEl: root.querySelector<HTMLElement>("[data-svv2-page-symbols]")!,
    shortcutsPageEl: root.querySelector<HTMLElement>("[data-svv2-page-shortcuts]")!,
    symbolsSummaryEl: root.querySelector<HTMLElement>("[data-svv2-symbols-summary]")!,
    symbolsDetailEl: root.querySelector<HTMLElement>("[data-svv2-symbols-detail]")!,
    filesTitleEl: root.querySelector<HTMLElement>("[data-svv2-files-title]")!,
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
    toolbarStatusEl: root.querySelector<HTMLElement>("[data-svv2-status]")!,
    navBackEl: root.querySelector<HTMLButtonElement>("[data-svv2-nav-back]")!,
    navForwardEl: root.querySelector<HTMLButtonElement>("[data-svv2-nav-forward]")!,
    modeToggleEl: root.querySelector<HTMLButtonElement>("[data-svv2-mode-toggle]")!,
    exportButtonEl: root.querySelector<HTMLButtonElement>("[data-svv2-export]")!,
    editorEl: root.querySelector<HTMLElement>("[data-svv2-editor]")!,
    zoomOutEl: root.querySelector<HTMLButtonElement>("[data-svv2-zoom-out]")!,
    zoomInEl: root.querySelector<HTMLButtonElement>("[data-svv2-zoom-in]")!,
    zoomResetEl: root.querySelector<HTMLButtonElement>("[data-svv2-zoom-reset]")!,
    zoomValueEl: root.querySelector<HTMLElement>("[data-svv2-zoom-value]")!,
    loadingEl: root.querySelector<HTMLElement>("[data-svv2-loading]")!,
    loadingTitleEl: root.querySelector<HTMLElement>("[data-svv2-loading-title]")!,
    loadingDetailEl: root.querySelector<HTMLElement>("[data-svv2-loading-detail]")!,
    workspaceContextMenuEl: root.querySelector<HTMLElement>("[data-svv2-workspace-context]")!,
  };
}
