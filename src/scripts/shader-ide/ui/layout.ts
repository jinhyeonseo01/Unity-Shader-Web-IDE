import { getViewerText, type ViewerLocale } from "../i18n";
import type { ViewerTextKey, ViewerTextParams } from "../i18n-types";
import { mountLayoutIcons } from "./layout-icons";
import { renderViewerLayoutMarkup } from "./layout-markup";
import { queryViewerLayout } from "./layout-query";
import type { ViewerLayout } from "./layout-types";

export type { ViewerLayout } from "./layout-types";

let viewerLayoutInstanceId = 0;

export function mountViewerLayout(root: HTMLElement, locale: ViewerLocale): ViewerLayout {
  const text = (key: ViewerTextKey, params?: ViewerTextParams) => getViewerText(locale, key, params);
  const highlightSettingsPopoverId = `ide-highlight-settings-${++viewerLayoutInstanceId}`;

  root.innerHTML = renderViewerLayoutMarkup(text, highlightSettingsPopoverId);
  mountLayoutIcons(root);
  return queryViewerLayout(root);
}
