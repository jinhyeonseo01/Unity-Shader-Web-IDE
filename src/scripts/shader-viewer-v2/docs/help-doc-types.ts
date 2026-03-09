export type ViewerHelpLocale = "ko" | "en" | "zh" | "ja";

export type ViewerHelpSectionId =
  | "overview"
  | "workspace"
  | "intellisense"
  | "support";

export type ViewerHelpDoc = {
  docId: string;
  title: string;
  summary: string;
  markdown: string;
  html: string;
};

export type ViewerHelpSection = {
  sectionId: ViewerHelpSectionId;
  label: string;
  docs: ViewerHelpDoc[];
};

export type ViewerHelpCatalog = {
  locale: ViewerHelpLocale;
  sections: ViewerHelpSection[];
};
