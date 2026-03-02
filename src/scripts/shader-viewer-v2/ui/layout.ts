export type ViewerV2Layout = {
  shellEl: HTMLElement;
  filesPanelEl: HTMLElement;
  outlinePanelEl: HTMLElement;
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
  loadingEl: HTMLElement;
  loadingTitleEl: HTMLElement;
  loadingDetailEl: HTMLElement;
};

export function mountViewerV2Layout(root: HTMLElement): ViewerV2Layout {
  root.innerHTML = `
    <div class="shader-viewer-v2-shell" data-svv2-shell>
      <aside class="shader-viewer-v2-panel shader-viewer-v2-files" data-svv2-files-panel>
        <div class="shader-viewer-v2-panel-head">
          <span class="shader-viewer-v2-panel-title">Files</span>
          <button type="button" class="shader-viewer-v2-btn" data-svv2-files-toggle aria-label="Toggle files panel">◀</button>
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
            <button type="button" class="shader-viewer-v2-btn" data-svv2-mode-toggle>Edit</button>
            <button type="button" class="shader-viewer-v2-btn" data-svv2-export>Export</button>
          </div>
          <p class="shader-viewer-v2-status" data-svv2-status>Ready.</p>
        </header>
        <div class="shader-viewer-v2-editor" data-svv2-editor></div>
      </section>
    </div>
    <div class="shader-viewer-v2-loading" data-svv2-loading hidden>
      <div class="shader-viewer-v2-loading-card">
        <p class="shader-viewer-v2-loading-title" data-svv2-loading-title>Loading...</p>
        <p class="shader-viewer-v2-loading-detail" data-svv2-loading-detail>Preparing project symbols...</p>
      </div>
    </div>
  `;

  return {
    shellEl: root.querySelector<HTMLElement>("[data-svv2-shell]")!,
    filesPanelEl: root.querySelector<HTMLElement>("[data-svv2-files-panel]")!,
    outlinePanelEl: root.querySelector<HTMLElement>("[data-svv2-outline-panel]")!,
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
    loadingEl: root.querySelector<HTMLElement>("[data-svv2-loading]")!,
    loadingTitleEl: root.querySelector<HTMLElement>("[data-svv2-loading-title]")!,
    loadingDetailEl: root.querySelector<HTMLElement>("[data-svv2-loading-detail]")!,
  };
}
