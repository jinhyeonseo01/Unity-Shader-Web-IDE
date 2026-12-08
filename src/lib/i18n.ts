import type { LocaleCode } from "./locale-core";
import { withLocalePrefixByCode } from "./locale-routing";

export type Locale = LocaleCode;

export function withLocalePrefix(routePath: string, locale: Locale): string {
  return withLocalePrefixByCode(routePath, locale);
}
