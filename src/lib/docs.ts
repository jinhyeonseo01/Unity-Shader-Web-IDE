import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { normalizePathSlashes } from "./path-utils";
import {
  isGeneratedCodeIndexDoc,
  isGeneratedCodeLeafDoc,
  isGeneratedFeaturedShaderDoc,
  toRoutePath,
} from "./doc-routes";

export type DocEntry = {
  relativePath: string;
  routePath: string;
  title: string;
  description: string;
  content: string;
};

export type SidebarGroup = {
  id: string;
  title: string;
  description?: string;
  docs: DocEntry[];
  defaultOpen?: boolean;
};

export type SidebarSection = {
  id: string;
  title: string;
  description: string;
  groups: SidebarGroup[];
};

type SidebarBucket = "core" | "imported" | "generated";
type ChapterBand = {
  id: string;
  title: string;
  description: string;
  start: number;
  end: number;
};

const sorter = new Intl.Collator("en", { numeric: true, sensitivity: "base" });
const docsRoot = path.join(process.cwd(), "book");
const coreChapterBands: ChapterBand[] = [
  {
    id: "foundations",
    title: "Foundations (00-09)",
    description: "SRP/URP 기본 구조와 셰이더 작성의 기반",
    start: 0,
    end: 9,
  },
  {
    id: "pipeline-practice",
    title: "Pipeline Practice (10-22)",
    description: "실무형 패스/포스트/호환성 패턴",
    start: 10,
    end: 22,
  },
  {
    id: "subculture-research",
    title: "Subculture Research (23-34)",
    description: "게임 사례/리서치 허브 중심 분석",
    start: 23,
    end: 34,
  },
  {
    id: "tech-deep-dive",
    title: "Tech Deep Dive (35-48)",
    description: "기술 단위별 심화(램프, SDF, OIT 등)",
    start: 35,
    end: 48,
  },
];

let docsCache: DocEntry[] | null = null;

export function getAllDocs(): DocEntry[] {
  if (docsCache) {
    return docsCache;
  }

  if (!fs.existsSync(docsRoot)) {
    throw new Error(`book 디렉터리를 찾을 수 없습니다: ${docsRoot}`);
  }

  const docs = collectDocs(docsRoot);
  docs.sort((a, b) => sorter.compare(a.relativePath, b.relativePath));
  docsCache = docs;
  return docs;
}

export function getDocByRelativePath(relativePath: string): DocEntry | undefined {
  const normalized = normalizePath(relativePath);
  return getAllDocs().find((doc) => doc.relativePath === normalized);
}

export function groupDocsForSidebar(docs: DocEntry[]): SidebarSection[] {
  const buckets: Record<SidebarBucket, DocEntry[]> = {
    core: [],
    imported: [],
    generated: [],
  };

  for (const doc of docs) {
    if (
      doc.routePath === "/" ||
      (isGeneratedCodeLeafDoc(doc.relativePath) && !isGeneratedFeaturedShaderDoc(doc.relativePath))
    ) {
      continue;
    }

    buckets[classifySidebarBucket(doc.relativePath)].push(doc);
  }

  const sections: SidebarSection[] = [];
  const coreGroups = buildCoreGroups(buckets.core);
  const importedGroups = buildPathGroups(buckets.imported, "imported/");
  const generatedGroups = buildPathGroups(buckets.generated, "generated/");

  if (generatedGroups.length) {
    sections.push({
      id: "generated",
      title: "Generated Reference",
      description: "자동 생성된 레퍼런스와 인덱스입니다.",
      groups: generatedGroups,
    });
  }
  if (coreGroups.length) {
    sections.push({
      id: "core",
      title: "Core Study Track",
      description: "핵심 학습 흐름을 순서대로 구성한 메인 챕터입니다.",
      groups: coreGroups,
    });
  }
  if (importedGroups.length) {
    sections.push({
      id: "imported",
      title: "Imported Notes",
      description: "외부 자료를 정리한 참고 모음입니다.",
      groups: importedGroups,
    });
  }

  return sections;
}

function collectDocs(currentDir: string, relativeDir = ""): DocEntry[] {
  const docs: DocEntry[] = [];
  const entries = fs.readdirSync(currentDir, { withFileTypes: true });
  entries.sort((a, b) => sorter.compare(a.name, b.name));

  for (const entry of entries) {
    if (entry.name === ".vitepress") {
      continue;
    }

    const absolutePath = path.join(currentDir, entry.name);
    const relativePath = relativeDir
      ? path.posix.join(relativeDir, entry.name)
      : entry.name;

    if (entry.isDirectory()) {
      docs.push(...collectDocs(absolutePath, relativePath));
      continue;
    }

    if (!entry.isFile() || !entry.name.toLowerCase().endsWith(".md")) {
      continue;
    }

    docs.push(readDocEntry(absolutePath, relativePath));
  }

  return docs;
}

function readDocEntry(filePath: string, relativePath: string): DocEntry {
  const raw = fs.readFileSync(filePath, "utf8");
  const parsed = matter(raw);
  const title = readTitle(parsed.data.title, parsed.content, relativePath);
  const description = readDescription(parsed.data.description);

  return {
    relativePath: normalizePath(relativePath),
    routePath: toRoutePath(relativePath),
    title,
    description,
    content: parsed.content,
  };
}

function readTitle(frontmatterTitle: unknown, markdownBody: string, relativePath: string): string {
  if (typeof frontmatterTitle === "string" && frontmatterTitle.trim()) {
    return frontmatterTitle.trim();
  }

  const headingMatch = markdownBody.match(/^#\s+(.+)$/m);
  if (headingMatch && headingMatch[1].trim()) {
    return headingMatch[1].trim();
  }

  return path.basename(relativePath, ".md");
}

function readDescription(frontmatterDescription: unknown): string {
  if (typeof frontmatterDescription === "string") {
    return frontmatterDescription.trim();
  }
  return "";
}

function normalizePath(input: string): string {
  return normalizePathSlashes(input);
}

function classifySidebarBucket(relativePath: string): SidebarBucket {
  if (relativePath.startsWith("imported/")) {
    return "imported";
  }
  if (relativePath.startsWith("generated/")) {
    return "generated";
  }
  return "core";
}

function buildCoreGroups(docs: DocEntry[]): SidebarGroup[] {
  const groups = coreChapterBands.map((band) => ({
    id: band.id,
    title: band.title,
    description: band.description,
    start: band.start,
    end: band.end,
    docs: [] as DocEntry[],
    defaultOpen: band.id === "foundations",
  }));
  const uncategorized: DocEntry[] = [];

  for (const doc of docs) {
    const chapterNo = extractChapterNumber(doc.relativePath);
    if (chapterNo === null) {
      uncategorized.push(doc);
      continue;
    }

    const matchedGroup = groups.find(
      (group) => chapterNo >= group.start && chapterNo <= group.end,
    );

    if (matchedGroup) {
      matchedGroup.docs.push(doc);
      continue;
    }

    uncategorized.push(doc);
  }

  const result: SidebarGroup[] = groups
    .filter((group) => group.docs.length > 0)
    .map(({ start, end, ...group }) => group);
  if (uncategorized.length > 0) {
    result.push({
      id: "misc",
      title: "Miscellaneous",
      description: "번호 체계 밖의 문서",
      docs: uncategorized,
      defaultOpen: false,
    });
  }

  return result;
}

function buildPathGroups(docs: DocEntry[], prefix: string): SidebarGroup[] {
  const grouped = new Map<string, DocEntry[]>();

  for (const doc of docs) {
    const key = groupKeyFromPath(doc.relativePath, prefix);
    const bucket = grouped.get(key);
    if (bucket) {
      bucket.push(doc);
      continue;
    }
    grouped.set(key, [doc]);
  }

  return Array.from(grouped.entries())
    .sort(([a], [b]) => sorter.compare(a, b))
    .map(([key, groupedDocs], index) => ({
      id: `${prefix.replace(/\W+/g, "-")}${key}`,
      title: formatGroupTitle(key),
      docs: groupedDocs,
      defaultOpen: index === 0,
    }));
}

function groupKeyFromPath(relativePath: string, prefix: string): string {
  if (
    prefix === "generated/" &&
    (isGeneratedCodeIndexDoc(relativePath) || isGeneratedFeaturedShaderDoc(relativePath))
  ) {
    return "overview";
  }

  const stripped = relativePath.startsWith(prefix)
    ? relativePath.slice(prefix.length)
    : relativePath;
  const [firstSegment] = stripped.split("/");
  if (!firstSegment || firstSegment.toLowerCase().endsWith(".md")) {
    return "overview";
  }
  return firstSegment;
}

function formatGroupTitle(key: string): string {
  if (key === "overview") {
    return "Overview";
  }

  return key
    .replace(/\.md$/i, "")
    .split(/[-_]+/g)
    .filter(Boolean)
    .map((part) =>
      /^[a-z]{2,4}$/i.test(part)
        ? part.toUpperCase()
        : part.slice(0, 1).toUpperCase() + part.slice(1),
    )
    .join(" ");
}

function extractChapterNumber(relativePath: string): number | null {
  const filename = path.posix.basename(relativePath);
  const match = filename.match(/^(\d{2})-/);
  if (!match) {
    return null;
  }
  return Number(match[1]);
}
