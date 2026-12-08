// Page model and text for the `/symbol/<name>/` entry pages (plan §3.10).
// Data comes from `buildSymbolPages()` (src/lib/symbol-pages.mjs).
import { SITE_NAME } from "./site-config";

export type IdeSymbolDefinition = {
  kind: string;
  fileId: string;
  package: string;
  line: number; // 1-based
  col: number; // 1-based
  detail: string;
  fileRoutePath: string;
  code: string; // definition source (body up to 60 lines), empty when unknown
  doc: string; // doc comment directly above the definition, empty when none
  fields: Array<{ type: string; name: string; semantic: string }>; // struct fields, empty otherwise
  expansion: string; // macro use expanded with its parameter names, empty when it adds nothing to the body
};

export type IdeSymbolSeo = {
  name: string;
  routePath: string;
  description: string; // reviewed description (src/data/symbol-descriptions.json), empty when none
  kinds: string[];
  packages: string[];
  packageVersion: string;
  useCount: number;
  usedInFiles: number;
  usedIn: Array<{ fileId: string; fileRoutePath: string; count: number }>; // most uses first
  definitions: IdeSymbolDefinition[];
};

/** File page of the definition, opened at the definition line (`?line=&col=` deep link). */
export function getSymbolDefinitionHref(definition: IdeSymbolDefinition): string {
  return `${definition.fileRoutePath}?line=${definition.line}&col=${definition.col}`;
}

const fileNameOf = (fileId: string) => fileId.split("/").at(-1) || fileId;

function packageLabel(symbol: IdeSymbolSeo): string {
  return `${symbol.packages.join("/")}${symbol.packageVersion ? ` ${symbol.packageVersion}` : ""}`;
}

/** `GetMainLight — URP 17.6 HLSL function | Unity Shader Web IDE` */
export function getSymbolSeoTitle(symbol: IdeSymbolSeo): string {
  return `${symbol.name} — ${packageLabel(symbol)} HLSL ${symbol.kinds.join("/")} | ${SITE_NAME}`;
}

/** Representative signature, definition file, overload and use counts. */
export function getSymbolSeoDescription(symbol: IdeSymbolSeo): string {
  const first = symbol.definitions[0];
  const count = symbol.definitions.length;
  const overloads = count > 1
    ? ` ${count} ${symbol.kinds.length === 1 && symbol.kinds[0] === "function" ? "overloads" : "definitions"}.`
    : "";
  const uses = symbol.useCount > 0 ? ` Used ${symbol.useCount} times in ${symbol.usedInFiles} files.` : "";
  return `${symbol.description ? `${symbol.description} ` : ""}${symbol.name} in Unity ${packageLabel(symbol)} shader source: ${first.detail}, defined in `
    + `${fileNameOf(first.fileId)}:${first.line}.${overloads}${uses} Open it in the ${SITE_NAME}.`;
}
