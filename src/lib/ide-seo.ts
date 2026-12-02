import type { IdeLocale, IdeWorkbenchPage } from "./ide-page-config";
import { getSiteText } from "../i18n/site";
import { SITE_NAME } from "./site-config";

interface IdeSeoMeta {
  title: string;
  description: string;
}

// Titles stay English in every locale (search results show the product name
// and the page's role); the descriptions are per locale (src/i18n/<code>/site.ts).
const IDE_PAGE_TITLES: Record<IdeWorkbenchPage, string> = {
  code: `${SITE_NAME} — Unity 6 URP Shader Source & IntelliSense`,
  edit: `Shader Workspace Editor | ${SITE_NAME}`,
  index: `HLSL Symbol Index | ${SITE_NAME}`,
  graph: `Include Graph | ${SITE_NAME}`,
  docs: `Help & Guides | ${SITE_NAME}`,
};

export function getIdeSeo(locale: IdeLocale, workbenchPage: IdeWorkbenchPage): IdeSeoMeta {
  return {
    title: IDE_PAGE_TITLES[workbenchPage],
    description: getSiteText(locale).seoDescriptions[workbenchPage],
  };
}
