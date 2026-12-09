// Shapes of the per-locale translation files (src/i18n/<code>/). English is the
// complete table and defines the keys; every other locale may leave keys out
// and falls back to English (plan §9 R9).
import type { IdeWorkbenchPage } from "../lib/ide-page-config";
import type { ViewerHelpSectionId } from "../scripts/shader-ide/docs/help-doc-types";
import type { GRAPH_TEXT, VIEWER_TEXT } from "./en/ui";

export type ViewerTextKey = keyof typeof VIEWER_TEXT;
export type ViewerTextTable = Partial<Record<ViewerTextKey, string>>;

export type GraphTextKey = keyof typeof GRAPH_TEXT;
export type GraphTextTable = Partial<Record<GraphTextKey, string>>;

/** Build-time text; one group per page part. English (en/site.ts) is complete. */
export type SiteText = {
  /** <title> per workbench page; the product name stays English. */
  seoTitles: Record<IdeWorkbenchPage, string>;
  /** <meta name="description"> per workbench page. */
  seoDescriptions: Record<IdeWorkbenchPage, string>;
  /** Crawlable intro of each workbench page; Documents lists its guides instead of points. */
  pageIntros: Record<IdeWorkbenchPage, { heading: string; body: string; points?: string[] }>;
  /** Summary shown inside <noscript>. */
  noscript: {
    heading: string;
    description: string;
    note: string;
    filesHeading: string;
    routesHeading: string;
    routeLabels: Record<IdeWorkbenchPage, string>;
  };
  /** Crawler-visible scaffold around the IDE mount point. */
  scaffold: {
    internalLinksLabel: string;
    homeLabel: string;
    browserRequirements: string;
    summaryLead: string;
    featuresHeading: string;
    supportLinksHeading: string;
    sourceIndexHeading: string;
    sourceIndexLabel: string;
    symbolIndexLabel: string;
    sourceIndexDescription: string;
    representativeFilesDescription: string;
    workbenchLinksDescription: string;
    featureList: string[];
  };
  /** Help docs sidebar section names (baked into the help catalog). */
  helpSections: Record<ViewerHelpSectionId, string>;
};
/** A locale's build-time text: any entry may be left out and falls back to English. */
export type SiteTextTable = { [Group in keyof SiteText]?: Partial<SiteText[Group]> };
