---
title: IntelliSense Direct Link と Macro ガイド
summary: host と pass だけでは足りないときに Direct HLSL Link と Direct Macro Link をどう使うか説明します。
section: intellisense
order: 23
---

# IntelliSense Analyzer: Direct HLSL Link と Direct Macro Link

[詳細設定インデックスに戻る](?doc=intellisense-detailed-settings)

このページでは、**Analyzer** タブ下段にある `Direct HLSL Link` と `Direct Macro Link` を説明します。

[![Analyzer タブの direct link 領域](/images/ide-help/intellisense/intellisense-analyzer-direct-links.webp)](/images/ide-help/intellisense/intellisense-analyzer-direct-links.webp)

Analyzer 下段ブロックには `Direct HLSL Link` と `Direct Macro Link` の preset-first 入口がまとめて配置されています。

## Direct HLSL Link

`Direct HLSL Link` は、host/pass 推定だけでは足りない場合に **追加の HLSL 系ファイルを手動で reachable 文脈に加える** 補助パネルです。

便利なケース:

- host shader は正しいが、特定 helper include をより強く補いたい
- 現在ファイルが複数 host で共有されていて auto bridge だけでは弱い
- 数個の補助 HLSL を加えて hover や `F12` の変化を試したい

重要な違い:

- Direct HLSL Link は **補助 reachable file** として働きます
- host bridge のような ancestor prefix visibility は作りません

つまり、実際の include 祖先を置き換えるものではなく、不足文脈を補う機能です。

## Direct Macro Link

Direct Macro Link は、現在の analyzer bridge 文脈で使う **外部注入 macro 集合** を管理します。

この領域は 2 つのサブタブに分かれています。

[![Direct Macro Link - Presets](/images/ide-help/intellisense/intellisense-macro-presets.webp)](/images/ide-help/intellisense/intellisense-macro-presets.webp)

Presets タブは、代表的な URP とエンジン macro bundle を素早く適用する場所です。

[![Direct Macro Link - Individual Macros](/images/ide-help/intellisense/intellisense-macro-individual.webp)](/images/ide-help/intellisense/intellisense-macro-individual.webp)

Individual Macros タブは、上部の保存済みカスタムパネルと下の検索可能なグループ別トグルを細かく扱います。

### Presets タブ

Preset は、代表的な外部 macro bundle を一括で適用します。

表示順:

- `None`
- `Custom`
- `Lit`
- `ComplexLit`, `Terrain Lit`, `Lit + Lightmaps` などの拡張 preset

初期選択は `Lit` です。つまり一般的な URP Lit 系の `.hlsl` を開いたときは、host bridge と一緒に Lit 基準の外部 macro 文脈が既定値になります。

意味:

- `None`
  - 外部 macro 補正なしで最小文脈を使います
- `Custom`
  - ユーザーが個別 macro を調整した状態です
- `Lit` など
  - URP renderer や shader keyword 系から外部注入されやすい代表 bundle を適用します

### Individual Macros タブ

[![Direct Macro Link - Individual Macros expanded](/images/ide-help/intellisense/intellisense-macro-individual-expanded.webp)](/images/ide-help/intellisense/intellisense-macro-individual-expanded.webp)

この拡大ビューでは、上部の saved custom パネルと下の検索可能なグループ別外部 macro toggle を一画面で確認できます。

- `Current Context`
- `URP Lighting`
- `GI Probe`
- `Material Surface`
- `Engine Platform`
- `Saved Custom`

ここでは次の操作ができます。

- 内蔵 macro をグループ単位で ON/OFF
- custom macro を直接追加
- 保存済み custom macro を削除

Direct Macro Link が扱うのは、現在ファイル内の `#define` ではありません。IDE に **エンジン、Renderer、shader keyword システムから外部注入される token** だと理解させるための仕組みです。

例:

- `INSTANCING_ON`
- `_MAIN_LIGHT_SHADOWS`
- `_ADDITIONAL_LIGHTS`
- `_REFLECTION_PROBE_ATLAS`

## `Lit` preset は何を意味しますか？

既定の `Lit` preset は、**典型的な URP Lit 外部文脈** を表す基準です。

反映しようとしているもの:

- ライティングとシャドウ系 keyword
- reflection probe、GI、lightmap 系 keyword
- instancing、stereo、platform 系 keyword
- Lit material でよく使われる surface feature keyword

つまり `Lit` は「このファイル内で `#define` されているもの」ではなく、**外部から入ってくる代表的な URP Lit 文脈** を意味します。

## 関連ページ

- [Analyzer タブ: Host .shader と Pass / Program](?doc=intellisense-analyzer-host-pass)
- [General タブ: 精度モードと dimming](?doc=intellisense-general-tab)
- [General タブ: キャッシュと初期化](?doc=intellisense-cache-and-reset)
