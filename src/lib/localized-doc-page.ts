import type { DocEntry } from "./docs";
import { getDocsForLocale } from "./docs";
import { routePathToSlug } from "./doc-routes";
import { renderMarkdown, type TocItem } from "./markdown";
import { isLocalizedContentAvailable, type Locale } from "./i18n";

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
  const docs = getDocsForLocale(locale);

  return docs
    .filter((doc) => doc.routePath !== "/")
    .map((doc) => {
      const slug = routePathToSlug(doc.routePath);
      const rendered = renderMarkdown(doc.content, doc.relativePath, locale, {
        stripLeadingH1: true,
      });
      const localizedContentAvailable = isLocalizedContentAvailable(doc.relativePath, locale);
      return {
        params: { slug },
        props: {
          docs,
          doc,
          localizedTitle: doc.title,
          localizedDescription: doc.description,
          html: rendered.html,
          toc: rendered.toc,
          localizedContentAvailable,
        } satisfies LocalizedDocPageProps,
      };
    });
}
