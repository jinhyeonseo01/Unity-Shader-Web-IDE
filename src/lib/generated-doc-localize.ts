import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import type { DocEntry } from "./docs";
import type { Locale } from "./i18n";

type LocalizedDocPayload = {
  title: string;
  description: string;
  content: string;
};

export function localizeDocForLocale(doc: DocEntry, locale: Locale): LocalizedDocPayload {
  const base: LocalizedDocPayload = {
    title: doc.title,
    description: doc.description,
    content: doc.content,
  };

  if (locale !== "en") return base;

  const override = tryLoadEnglishOverride(doc.relativePath);
  if (override) return override;

  if (!doc.relativePath.startsWith("generated/")) return base;

  return {
    title: translateGeneratedText(base.title),
    description: translateGeneratedText(base.description),
    content: translateGeneratedText(base.content),
  };
}

const EN_OVERRIDE_ROOT = path.join(process.cwd(), "book", "i18n", "en");

function tryLoadEnglishOverride(relativePath: string): LocalizedDocPayload | null {
  const normalized = String(relativePath || "").replace(/\\/g, "/").trim();
  if (!normalized) return null;

  const overridePath = path.join(EN_OVERRIDE_ROOT, ...normalized.split("/"));
  if (!fs.existsSync(overridePath)) return null;

  const raw = fs.readFileSync(overridePath, "utf8");
  const parsed = matter(raw);
  const content = String(parsed.content || "");
  const title = readTitle(parsed.data?.title, content, normalized);
  const description = readDescription(parsed.data?.description);

  return { title, description, content };
}

function readTitle(frontmatterTitle: unknown, markdownBody: string, relativePath: string): string {
  if (typeof frontmatterTitle === "string" && frontmatterTitle.trim()) {
    return frontmatterTitle.trim();
  }

  const headingMatch = String(markdownBody || "").match(/^#\s+(.+)$/m);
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

function translateGeneratedText(input: string): string {
  let output = input;

  const replacements: Array<[RegExp, string]> = [
    [/\(Generated\) Shader Code Viewer Index/g, "(Generated) Shader Code Viewer Index"],
    [/생성일/g, "Generated on"],
    [/URP 버전/g, "URP version"],
    [/Core 버전/g, "Core version"],
    [/파일 수/g, "File count"],
    [/라인 수/g, "Line count"],
    [/파일 인덱스/g, "File index"],
    [/함수 인덱스/g, "Functions index"],
    [/구조체 인덱스/g, "Structs index"],
    [/매크로 인덱스/g, "Macros index"],
    [/include 인덱스/g, "Includes index"],
    [/빠른 Shader Viewer/g, "Quick Shader Viewer"],
    [/기본 \.shader 파일 바로가기/g, "Featured .shader shortcuts"],
    [/생성 커맨드/g, "Generation command"],
    [/주요 산출물/g, "Key artifacts"],
    [/최신 생성 정보/g, "Latest generation info"],
    [/출력 폴더/g, "Output directory"],
    [/운영 원칙/g, "Operational notes"],
    [/이 폴더는 \*\*자동 생성 산출물\*\*을 저장하기 위한 공간입니다\./g, "This folder stores **auto-generated artifacts**."],
    [/JavaScript가 비활성화된 경우 인터랙션 기능\(정의 이동\/참조\/hover\/outline\)은 동작하지 않습니다\./g, "If JavaScript is disabled, interactive features (go to definition/references/hover/outline) are unavailable."],
    [/자동 생성된 레퍼런스와 인덱스입니다\./g, "Auto-generated references and indices."],
    [/기반 읽기 전용 Shader Code Viewer \(정적 인덱스\)/g, "based read-only Shader Code Viewer (static index)"],
    [/기반 URP\/Core HLSL \+ Shader 뷰어 파일 인덱스/g, "based URP/Core HLSL + Shader viewer file index"],
    [/기반으로 URP\/Core HLSL 함수 시그니처\/정의 위치를 자동 추출/g, "auto-extracted URP/Core HLSL function signatures and definition locations"],
    [/기반으로 URP\/Core HLSL 구조체 정의\/필드 목록을 자동 추출/g, "auto-extracted URP/Core HLSL struct definitions and field lists"],
    [/기반으로 URP\/Core HLSL 매크로\(#define\) 정의를 자동 추출/g, "auto-extracted URP/Core HLSL macro (#define) definitions"],
    [/기반으로 URP\/Core HLSL include 지시문\(#include\/#include_with_pragmas\) 정의 위치를 자동 추출/g, "auto-extracted URP/Core HLSL include directive (#include/#include_with_pragmas) definition locations"],
    [/기반으로 파일별 제공 심볼\(함수\/구조체\/매크로\) 인덱스를 자동 생성/g, "auto-generated per-file symbol index (functions/structs/macros)"],
    [/기반으로 Lit 학습 핵심 심볼의 정의 위치\/대표 참조를 자동 추출/g, "auto-extracted definition locations and representative references of key Lit study symbols"],
  ];

  for (const [pattern, next] of replacements) {
    output = output.replace(pattern, next);
  }

  return output;
}
