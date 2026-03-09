import type { DocEntry } from "./docs";
import { getDocsForLocale } from "./docs";
import { routePathToSlug } from "./doc-routes";
import { isLocalizedContentAvailable, type Locale } from "./i18n";

export type LocalizedDocPageLocale = Exclude<Locale, "ko">;

export type LocalizedDocPageProps = {
  docs: DocEntry[];
  doc: DocEntry;
  localizedContentAvailable: boolean;
};

export async function buildLocalizedDocStaticPaths(locale: LocalizedDocPageLocale) {
  const docs = await getDocsForLocale(locale);

  return docs
    .filter((doc) => doc.routePath !== "/")
    .map((doc) => {
      const slug = routePathToSlug(doc.routePath);
      const localizedContentAvailable = isLocalizedContentAvailable(doc.relativePath, locale);
      return {
        params: { slug },
        props: {
          docs,
          doc,
          localizedContentAvailable,
        } satisfies LocalizedDocPageProps,
      };
    });
}
