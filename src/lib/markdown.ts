export type TocItem = {
  id: string;
  level: number;
  text: string;
};

type MarkdownHeading = {
  depth: number;
  slug: string;
  text: string;
};

export function toTocItems(headings: MarkdownHeading[]): TocItem[] {
  return headings
    .filter((heading) => heading.depth >= 2 && heading.depth <= 4)
    .map((heading) => ({
      id: String(heading.slug || "").trim(),
      level: Number(heading.depth),
      text: String(heading.text || "").trim(),
    }))
    .filter((heading) => !!heading.id && !!heading.text);
}
