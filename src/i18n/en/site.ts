// Build-time text (SEO descriptions, the no-JavaScript summary, the crawler
// scaffold, help section names). English is complete; other locales fall back
// to it per entry (getSiteText).
import type { SiteText } from "../types";
import { SITE_NAME } from "../../lib/site-config";

export const SITE_TEXT: SiteText = {
  seoTitles: {
    code: `${SITE_NAME} — Unity 6 URP Shader Source & IntelliSense`,
    edit: `Shader Workspace Editor | ${SITE_NAME}`,
    index: `HLSL Symbol Index | ${SITE_NAME}`,
    graph: `Include Graph | ${SITE_NAME}`,
    docs: `Help & Guides | ${SITE_NAME}`,
  },
  seoDescriptions: {
    code: "Read Unity 6 URP/Core shader source in the browser with IntelliSense: go to definition, references, hover info and keyword variants, resolved the way Unity compiles them.",
    edit: "Edit your own .shader and .hlsl files against Unity 6 URP/Core in the browser, with the same IntelliSense, folders, ZIP import and export, and share links.",
    index: "Search every HLSL function, struct, macro and variable in the Unity 6 URP/Core shaders and jump to where it is defined.",
    graph: "Follow the #include relationships between Unity 6 URP/Core shader files as an interactive graph.",
    docs: `Guides for the ${SITE_NAME}: the layout, keyword variants, the analyzer, display settings, workspaces and shortcuts.`,
  },
  noscript: {
    heading: "Unity URP/Core Shader IntelliSense",
    description:
      "This IDE provides Unity 6 URP/Core shader code exploration, definition/reference navigation, workspace editing, and symbol index/graph browsing.",
    note: "This summary is provided for non-JavaScript crawlers and basic browsers.",
    filesHeading: "Representative Shader Files",
    routesHeading: "IDE Surfaces",
    routeLabels: {
      code: "Shaders",
      edit: "Workspaces",
      index: "Index",
      graph: "Graph",
      docs: "Documents",
    },
  },
  scaffold: {
    internalLinksLabel: "Related IDE links",
    homeLabel: "Home",
    browserRequirements: "Requires JavaScript and a modern browser.",
    summaryLead:
      "This web IDE is built for reading shipped Unity 6 URP/Core shader sources in the browser while moving through definitions, references, IntelliSense, and workspace editing flows.",
    featuresHeading: "Core Capabilities",
    supportLinksHeading: "Related Guides",
    sourceIndexHeading: "Complete Shader Source Index",
    sourceIndexLabel: "Shader Source Index",
    symbolIndexLabel: "HLSL symbol index",
    sourceIndexDescription:
      "These links point to server-rendered source pages that search crawlers can follow.",
    representativeFilesDescription:
      "These file IDs are representative URP/Core shader entry points that this IDE uses as practical reference anchors.",
    workbenchLinksDescription:
      "These IDE pages cover code reading, workspace editing, symbol search, graph exploration, and built-in documentation.",
    featureList: [
      "Unity 6 URP/Core shader source browsing",
      "Go to definition, references, and completion",
      "Workspace editing with ZIP import and export",
      "Symbol index and include graph exploration",
    ],
  },
  helpSections: {
    start: "Getting started",
    reading: "Reading code",
    analysis: "Analysis & settings",
    workspace: "Workspaces",
    reference: "Reference",
  },
};
