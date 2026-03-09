/** @typedef {"en" | "zh" | "ja"} GeneratedDocLocale */

/**
 * @typedef {{
 *   pattern: RegExp;
 *   translations: Record<GeneratedDocLocale, string>;
 * }} GeneratedDocTranslationEntry
 */

/** @type {GeneratedDocTranslationEntry[]} */
const METADATA_ENTRIES = [
  {
    pattern: /생성일/g,
    translations: { en: "Generated on", zh: "生成日", ja: "生成日" },
  },
  {
    pattern: /URP 버전/g,
    translations: { en: "URP version", zh: "URP 版本", ja: "URP バージョン" },
  },
  {
    pattern: /Core 버전/g,
    translations: { en: "Core version", zh: "Core 版本", ja: "Core バージョン" },
  },
  {
    pattern: /URP 경로/g,
    translations: { en: "URP path", zh: "URP 路径", ja: "URP パス" },
  },
  {
    pattern: /Core 경로/g,
    translations: { en: "Core path", zh: "Core 路径", ja: "Core パス" },
  },
  {
    pattern: /URP 소스/g,
    translations: { en: "URP source", zh: "URP 源码", ja: "URP ソース" },
  },
  {
    pattern: /Core 소스/g,
    translations: { en: "Core source", zh: "Core 源码", ja: "Core ソース" },
  },
  {
    pattern: /출력 폴더/g,
    translations: { en: "Output directory", zh: "输出目录", ja: "出力ディレクトリ" },
  },
  {
    pattern: /기본 대상 버전/g,
    translations: { en: "Default target version", zh: "默认目标版本", ja: "既定対象バージョン" },
  },
  {
    pattern: /파일 수/g,
    translations: { en: "File count", zh: "文件数", ja: "ファイル数" },
  },
  {
    pattern: /라인 수/g,
    translations: { en: "Line count", zh: "行数", ja: "行数" },
  },
  {
    pattern: /정의:/g,
    translations: { en: "Definition:", zh: "定义:", ja: "定義:" },
  },
  {
    pattern: /필드 수:/g,
    translations: { en: "Field count:", zh: "字段数:", ja: "フィールド数:" },
  },
];

/** @type {GeneratedDocTranslationEntry[]} */
const README_ENTRIES = [
  {
    pattern: /이 폴더는 \*\*자동 생성 산출물\*\*을 저장하기 위한 공간입니다\./g,
    translations: {
      en: "This folder stores **auto-generated artifacts**.",
      zh: "此文件夹用于存放**自动生成产物**。",
      ja: "このフォルダは**自動生成成果物**を保存するための場所です。",
    },
  },
  {
    pattern: /최신 생성 정보/g,
    translations: { en: "Latest generation info", zh: "最新生成信息", ja: "最新生成情報" },
  },
  {
    pattern: /생성 커맨드/g,
    translations: { en: "Generation command", zh: "生成命令", ja: "生成コマンド" },
  },
  {
    pattern: /파이프라인 설정/g,
    translations: { en: "Pipeline config", zh: "管线配置", ja: "パイプライン設定" },
  },
  {
    pattern: /이번 생성에 사용한 커맨드:/g,
    translations: {
      en: "Command used for this generation:",
      zh: "本次生成使用的命令：",
      ja: "今回の生成で使用したコマンド:",
    },
  },
  {
    pattern: /주요 산출물/g,
    translations: { en: "Key artifacts", zh: "主要产物", ja: "主要成果物" },
  },
  {
    pattern: /빠른 Web IDE/g,
    translations: { en: "Quick Web IDE", zh: "快速 Web IDE", ja: "クイック Web IDE" },
  },
  {
    pattern: /IDE 진입:/g,
    translations: { en: "IDE entry:", zh: "IDE 入口：", ja: "IDE エントリ:" },
  },
  {
    pattern: /운영 원칙/g,
    translations: { en: "Operational notes", zh: "运用原则", ja: "運用ノート" },
  },
  {
    pattern:
      /URP 패키지 버전이 바뀌면\(특히 `com\.unity\.render-pipelines\.universal`\), 다시 생성해 최신 상태로 유지하세요\./g,
    translations: {
      en: "When the URP package version changes (especially `com.unity.render-pipelines.universal`), regenerate these files to keep them current.",
      zh: "当 URP 包版本发生变化时（尤其是 `com.unity.render-pipelines.universal`），请重新生成这些文件以保持最新状态。",
      ja: "URP パッケージのバージョンが変わったら（特に `com.unity.render-pipelines.universal`）、これらのファイルを再生成して最新状態を保ってください。",
    },
  },
  {
    pattern:
      /생성물은 \*\*시그니처\/필드\/정의 위치\/참조\*\* 중심이며, 최종 판단은 로컬 패키지 소스를 기준으로 하세요\./g,
    translations: {
      en: "Generated artifacts focus on **signatures/fields/definition locations/references**. Use the local package sources for final verification.",
      zh: "生成产物主要关注**签名/字段/定义位置/引用**，最终判断请以本地包源码为准。",
      ja: "生成物は**シグネチャ/フィールド/定義位置/参照**を中心にまとめています。最終判断はローカルのパッケージソースを基準にしてください。",
    },
  },
  {
    pattern:
      /코드 탐색\/정의 이동\/하이라이팅은 Web IDE\(`viewer-v2` manifest\/chunks\) 기준으로 동작합니다\./g,
    translations: {
      en: "Code browsing, go-to-definition, and highlighting follow the Web IDE (`viewer-v2` manifest/chunks) runtime data.",
      zh: "代码浏览、定义跳转与高亮都基于 Web IDE（`viewer-v2` manifest/chunks）运行时数据。",
      ja: "コード探索、定義ジャンプ、ハイライトは Web IDE（`viewer-v2` manifest/chunks）のランタイムデータを基準に動作します。",
    },
  },
];

/** @type {GeneratedDocTranslationEntry[]} */
const GRAPH_VIEW_ENTRIES = [
  {
    pattern: /조작/g,
    translations: { en: "Controls", zh: "操作", ja: "操作" },
  },
  {
    pattern: /휠 스크롤: 확대\/축소/g,
    translations: {
      en: "Mouse wheel: zoom in/out",
      zh: "滚轮：缩放",
      ja: "ホイール: 拡大/縮小",
    },
  },
  {
    pattern: /휠 클릭 드래그: 화면 이동/g,
    translations: {
      en: "Wheel-click drag: pan viewport",
      zh: "滚轮按下拖动：移动视图",
      ja: "ホイール押し込みドラッグ: 画面移動",
    },
  },
  {
    pattern: /좌클릭 드래그\(빈 영역\): 화면 이동/g,
    translations: {
      en: "Left-drag (empty space): pan viewport",
      zh: "左键拖动（空白区域）：移动视图",
      ja: "左ドラッグ（空白領域）: 画面移動",
    },
  },
  {
    pattern: /좌클릭\(노드\): 포커스/g,
    translations: {
      en: "Left-click (node): focus",
      zh: "左键单击（节点）：聚焦",
      ja: "左クリック（ノード）: フォーカス",
    },
  },
  {
    pattern: /우클릭: 포커스 취소, 시뮬레이션 정지/g,
    translations: {
      en: "Right-click: clear focus and stop simulation",
      zh: "右键：取消聚焦并停止模拟",
      ja: "右クリック: フォーカス解除とシミュレーション停止",
    },
  },
  {
    pattern:
      /선 의미: 실선과 점선은 모두 참조 관계를 의미합니다\. 실선은 대표\(직접\) 참조, 점선은 보조\(간접\) 참조입니다\. 파란색은 include를 호출하는 파일, 노란색은 include되는 파일을 나타냅니다\./g,
    translations: {
      en: "Edge meaning: both solid and dotted lines represent references. Solid lines indicate representative (direct) references, dotted lines indicate auxiliary (indirect) references. Blue nodes call an include, yellow nodes are included files.",
      zh: "连线含义：实线与虚线都表示引用关系。实线表示代表性（直接）引用，虚线表示辅助性（间接）引用。蓝色表示发起 include 的文件，黄色表示被 include 的文件。",
      ja: "線の意味: 実線と点線はいずれも参照関係を表します。実線は代表的な（直接）参照、点線は補助的な（間接）参照です。青は include を呼び出すファイル、黄は include されるファイルを示します。",
    },
  },
  {
    pattern:
      /클릭 시 노드가 이동하여 좌클릭 포커스가 잘 안된다면 빈 공간에 1회 우클릭 후 좌클릭을 해보세요\./g,
    translations: {
      en: "If the node moves too much to focus with a left click, try right-clicking once on empty space and then left-clicking again.",
      zh: "如果节点移动过多导致左键难以聚焦，请先在空白区域右键一次，再重新左键单击。",
      ja: "クリック時にノードが動いて左クリックでフォーカスしづらい場合は、空白領域で一度右クリックしてから左クリックを試してください。",
    },
  },
  {
    pattern: /include 관계만을 사용해 하향\/역방향 참조를 탐색합니다\./g,
    translations: {
      en: "Explore downstream and reverse references using include relationships only.",
      zh: "仅使用 include 关系来探索下游与反向引用。",
      ja: "include 関係だけを使って下流/逆方向参照を探索します。",
    },
  },
];

/** @type {GeneratedDocTranslationEntry[]} */
const DESCRIPTION_ENTRIES = [
  {
    pattern: /tools\/ 스크립트로 생성한 URP include 맵\/심볼 인덱스\/xref 모음\./g,
    translations: {
      en: "A collection of URP include maps, symbol indexes, and xref artifacts generated by the `tools/` scripts.",
      zh: "由 `tools/` 脚本生成的 URP include 映射、符号索引与交叉引用集合。",
      ja: "`tools/` スクリプトで生成した URP include マップ、シンボル索引、xref のコレクションです。",
    },
  },
  {
    pattern: /include 기반 셰이더 참조 그래프 뷰\./g,
    translations: {
      en: "include-based shader reference graph view.",
      zh: "基于 include 的着色器引用图视图。",
      ja: "include ベースのシェーダー参照グラフビュー。",
    },
  },
  {
    pattern: /Pass\/LightMode\/#include\/핵심 심볼 정의 위치 모음\./g,
    translations: {
      en: "Pass/LightMode/#include/key symbol definition location index.",
      zh: "Pass/LightMode/#include/关键符号定义位置索引。",
      ja: "Pass/LightMode/#include/主要シンボル定義位置の索引。",
    },
  },
  {
    pattern: /Lit 학습 핵심 심볼 정의\/참조 위치 모음\./g,
    translations: {
      en: "Lit-study key symbol definition/reference index.",
      zh: "Lit 学习关键符号定义/引用位置索引。",
      ja: "Lit 学習の主要シンボル定義/参照位置索引。",
    },
  },
  {
    pattern: /URP\/Core HLSL 구조체 정의\/필드 목록 모음\./g,
    translations: {
      en: "URP/Core HLSL struct definitions and field-list index.",
      zh: "URP/Core HLSL 结构体定义与字段列表索引。",
      ja: "URP/Core HLSL 構造体定義とフィールド一覧の索引。",
    },
  },
  {
    pattern: /URP\/Core HLSL 함수 시그니처\/정의 위치 모음\./g,
    translations: {
      en: "URP/Core HLSL function signatures and definition-location index.",
      zh: "URP/Core HLSL 函数签名与定义位置索引。",
      ja: "URP/Core HLSL 関数シグネチャと定義位置の索引。",
    },
  },
  {
    pattern: /URP\/Core HLSL 매크로\(#define\) 정의 모음\./g,
    translations: {
      en: "URP/Core HLSL macro (#define) definition index.",
      zh: "URP/Core HLSL 宏（#define）定义索引。",
      ja: "URP/Core HLSL マクロ（#define）定義の索引。",
    },
  },
  {
    pattern: /URP\/Core HLSL include 지시문\(#include\/#include_with_pragmas\) 모음\./g,
    translations: {
      en: "URP/Core HLSL include directive (#include/#include_with_pragmas) index.",
      zh: "URP/Core HLSL include 指令（#include/#include_with_pragmas）索引。",
      ja: "URP/Core HLSL include ディレクティブ（#include/#include_with_pragmas）索引。",
    },
  },
  {
    pattern: /URP\/Core HLSL 파일별 심볼\(함수\/구조체\/매크로\/include\) 인덱스\./g,
    translations: {
      en: "Per-file URP/Core HLSL symbol index (functions/structs/macros/includes).",
      zh: "按文件组织的 URP/Core HLSL 符号索引（函数/结构体/宏/include）。",
      ja: "ファイル別 URP/Core HLSL シンボル索引（関数/構造体/マクロ/include）。",
    },
  },
  {
    pattern: /URP\/Core \.shader 파일별 심볼\(함수\/구조체\/매크로\/include\) 인덱스\./g,
    translations: {
      en: "Per-file URP/Core .shader symbol index (functions/structs/macros/includes).",
      zh: "按文件组织的 URP/Core .shader 符号索引（函数/结构体/宏/include）。",
      ja: "ファイル別 URP/Core .shader シンボル索引（関数/構造体/マクロ/include）。",
    },
  },
  {
    pattern: /URP\/Core \.compute 파일별 심볼\(함수\/구조체\/매크로\/include\) 인덱스\./g,
    translations: {
      en: "Per-file URP/Core .compute symbol index (functions/structs/macros/includes).",
      zh: "按文件组织的 URP/Core .compute 符号索引（函数/结构体/宏/include）。",
      ja: "ファイル別 URP/Core .compute シンボル索引（関数/構造体/マクロ/include）。",
    },
  },
];

/** @type {GeneratedDocTranslationEntry[]} */
const NOTE_ENTRIES = [
  {
    pattern: /이 파일은 자동 생성 결과입니다\./g,
    translations: {
      en: "This file is an auto-generated result.",
      zh: "此文件为自动生成结果。",
      ja: "このファイルは自動生成結果です。",
    },
  },
  {
    pattern: /자동 생성 파일입니다\./g,
    translations: {
      en: "Auto-generated file.",
      zh: "自动生成文件。",
      ja: "自動生成ファイルです。",
    },
  },
  {
    pattern: /책의 설명\(16장\)과 함께 보되, 최종 판단은 URP 소스를 기준으로 하세요\./g,
    translations: {
      en: "Read this together with the book explanation (Chapter 16), but use the URP source for final verification.",
      zh: "请结合书中的说明（第 16 章）阅读，但最终判断请以 URP 源码为准。",
      ja: "書籍の説明（16章）とあわせて参照しつつ、最終判断は URP ソースを基準にしてください。",
    },
  },
  {
    pattern: /정의\/시그니처의 최종 판단은 로컬 URP\/Core 소스를 기준으로 하세요\./g,
    translations: {
      en: "Use the local URP/Core sources for final verification of definitions/signatures.",
      zh: "定义/签名的最终判断请以本地 URP/Core 源码为准。",
      ja: "定義/シグネチャの最終判断はローカル URP/Core ソースを基準にしてください。",
    },
  },
  {
    pattern: /최종 판단은 로컬 URP\/Core 소스를 기준으로 하세요\./g,
    translations: {
      en: "Use the local URP/Core sources for final verification.",
      zh: "最终判断请以本地 URP/Core 源码为准。",
      ja: "最終判断はローカル URP/Core ソースを基準にしてください。",
    },
  },
  {
    pattern: /최종 판단은 URP 소스를 기준으로 하세요\./g,
    translations: {
      en: "Use the URP source for final verification.",
      zh: "最终判断请以 URP 源码为准。",
      ja: "最終判断は URP ソースを基準にしてください。",
    },
  },
];

const TRANSLATION_GROUP_DEFINITIONS = [
  { id: "metadata", entries: METADATA_ENTRIES },
  { id: "readme", entries: README_ENTRIES },
  { id: "graph-view", entries: GRAPH_VIEW_ENTRIES },
  { id: "descriptions", entries: DESCRIPTION_ENTRIES },
  { id: "notes", entries: NOTE_ENTRIES },
];

/**
 * @param {GeneratedDocLocale} locale
 */
function buildLocaleGroups(locale) {
  return TRANSLATION_GROUP_DEFINITIONS.map((group) => ({
    id: group.id,
    rules: group.entries.map((entry) => [entry.pattern, entry.translations[locale]]),
  }));
}

export const GENERATED_DOC_LOCALIZATION_GROUPS_BY_LOCALE = {
  en: buildLocaleGroups("en"),
  zh: buildLocaleGroups("zh"),
  ja: buildLocaleGroups("ja"),
};

/**
 * @param {string} locale
 * @returns {Array<{ id: string, rules: Array<[RegExp, string]> }>}
 */
export function getGeneratedDocLocalizationGroups(locale) {
  if (locale === "en" || locale === "zh" || locale === "ja") {
    return GENERATED_DOC_LOCALIZATION_GROUPS_BY_LOCALE[locale];
  }
  return [];
}
