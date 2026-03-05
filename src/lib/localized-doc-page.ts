import type { DocEntry } from "./docs";
import { getAllDocs } from "./docs";
import { routePathToSlug } from "./doc-routes";
import { renderMarkdown, type TocItem } from "./markdown";
import { isLocalizedContentAvailable, type Locale } from "./i18n";
import { localizeDocForLocale } from "./generated-doc-localize";

export type LocalizedDocPageLocale = Exclude<Locale, "ko">;

export type LocalizedDocPageProps = {
  docs: DocEntry[];
  doc: DocEntry;
  localizedTitle: string;
  localizedDescription: string;
  html: string;
  toc: TocItem[];
  localizedContentAvailable: boolean;
};

export function buildLocalizedDocStaticPaths(locale: LocalizedDocPageLocale) {
  const docs = getAllDocs();

  return docs
    .filter((doc) => doc.routePath !== "/")
    .map((doc) => {
      const slug = routePathToSlug(doc.routePath);
      const localized = localizeDocForLocale(doc, locale);
      const rendered = renderMarkdown(localized.content, doc.relativePath, locale);
      const localizedContentAvailable = isLocalizedContentAvailable(doc.relativePath, locale);
      return {
        params: { slug },
        props: {
          docs,
          doc,
          localizedTitle: localized.title,
          localizedDescription: localized.description,
          html: rendered.html,
          toc: rendered.toc,
          localizedContentAvailable,
        } satisfies LocalizedDocPageProps,
      };
    });
}
