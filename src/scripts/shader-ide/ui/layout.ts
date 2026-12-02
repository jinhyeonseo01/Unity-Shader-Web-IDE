import { getViewerV2Text, type ViewerV2Locale } from "../i18n";
import type { ViewerV2TextKey, ViewerV2TextParams } from "../i18n-types";
import { mountLayoutIcons } from "./layout-icons";
import { renderViewerV2LayoutMarkup } from "./layout-markup";
import { queryViewerV2Layout } from "./layout-query";
import type { ViewerV2Layout } from "./layout-types";

export type { ViewerV2Layout } from "./layout-types";

let viewerV2LayoutInstanceId = 0;

export function mountViewerV2Layout(root: HTMLElement, locale: ViewerV2Locale): ViewerV2Layout {
  const text = (key: ViewerV2TextKey, params?: ViewerV2TextParams) => getViewerV2Text(locale, key, params);
  const highlightSettingsPopoverId = `svv2-highlight-settings-${++viewerV2LayoutInstanceId}`;

  root.innerHTML = renderViewerV2LayoutMarkup(text, highlightSettingsPopoverId);
  mountLayoutIcons(root);
  return queryViewerV2Layout(root);
}
