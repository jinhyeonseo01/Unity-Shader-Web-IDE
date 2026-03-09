import type { ViewerHelpSection } from "../docs/help-doc-types";

export type RenderDocsSitemapOptions = {
  sections: ViewerHelpSection[];
  query: string;
  activeDocId: string | null;
  listEl: HTMLElement;
  emptyEl: HTMLElement;
  onSelect: (docId: string) => void;
};

function normalize(text: string): string {
  return String(text || "").trim().toLowerCase();
}

export function renderDocsSitemap(options: RenderDocsSitemapOptions): void {
  const q = normalize(options.query);
  options.listEl.innerHTML = "";

  let renderedCount = 0;
  for (const section of options.sections) {
    const docs = section.docs.filter((doc: ViewerHelpSection["docs"][number]) => {
      if (!q) return true;
      return normalize(doc.title).includes(q) || normalize(doc.summary).includes(q) || normalize(doc.docId).includes(q);
    });
    if (docs.length === 0) continue;

    const sectionWrap = document.createElement("section");
    sectionWrap.className = "shader-viewer-v2-docs-group";

    const heading = document.createElement("h3");
    heading.className = "shader-viewer-v2-docs-group-title";
    heading.textContent = section.label;
    sectionWrap.appendChild(heading);

    const list = document.createElement("div");
    list.className = "shader-viewer-v2-docs-group-list";
    for (const doc of docs) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = `shader-viewer-v2-item shader-viewer-v2-docs-item${doc.docId === options.activeDocId ? " is-active" : ""}`;
      button.title = doc.summary || doc.title;
      button.setAttribute("data-svv2-doc-id", doc.docId);

      const title = document.createElement("span");
      title.className = "shader-viewer-v2-docs-item-title";
      title.textContent = doc.title;
      button.appendChild(title);

      const summary = document.createElement("span");
      summary.className = "shader-viewer-v2-docs-item-summary";
      summary.textContent = doc.summary;
      button.appendChild(summary);

      button.addEventListener("click", () => {
        options.onSelect(doc.docId);
      });
      list.appendChild(button);
      renderedCount += 1;
    }
    sectionWrap.appendChild(list);
    options.listEl.appendChild(sectionWrap);
  }

  options.emptyEl.hidden = renderedCount > 0;
}

