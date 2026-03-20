---
title: IntelliSense Analyzer Host と Pass ガイド
summary: standalone HLSL の主要な解析文脈を決める Host .shader と Pass / Program を説明します。
section: intellisense
order: 22
---

# IntelliSense Analyzer: Host .shader と Pass / Program

[詳細設定インデックスに戻る](?doc=intellisense-detailed-settings)

このページでは、**Analyzer** タブ上段の host `.shader` と embedded HLSL scope の決定部分だけを説明します。

[![Analyzer タブの host / pass コントロール](/images/ide-help/intellisense/intellisense-analyzer-host-pass.webp)](/images/ide-help/intellisense/intellisense-analyzer-host-pass.webp)

Analyzer 上段ブロックは、現在のファイルをどの `Host .shader` と `Pass / Program` 文脈に固定するかを決める中心領域です。

## なぜこの設定が必要ですか？

standalone `.hlsl` を単独で開くと、次の情報が不足しがちです。

- どの `.shader` がこのファイルを include しているか
- どの `HLSLPROGRAM`, `Pass`, `LightMode` 文脈に属しているか
- どの外部 macro や pragma 組み合わせが有効なのか

Analyzer タブは、その不足を **host bridge** で補います。

## `Host .shader` は何を意味しますか？

`Host .shader` は、現在の `.hlsl` の解析文脈をどの ShaderLab host に紐づけるかを決める入力です。

たとえば `Lit.shader` を host に選ぶと、IDE はその shader から現在ファイルまでの include chain をたどり、次の情報を導きます。

- 関連する reachable file 集合
- ancestor include chain
- ancestor file の prefix-visible な宣言と macro
- 選択された pass/program 文脈で有効な bridge macro

つまり host 選択は単なる参照先ではなく、**現在の HLSL をどう解釈するかの基準点** です。

## なぜ `Pass / Program` が必要ですか？

同じ `.shader` の中には複数の `HLSLPROGRAM` block が入ることがあります。ある block では現在の `.hlsl` が使われていても、別の block では使われていない、または異なる pragma や macro 集合を持つことがあります。

そのため `Pass / Program` は、**選択した host の中でどの embedded HLSL block を採用するか** を決めます。

挙動:

- `Auto infer`
  - include ancestry を見て一致する block を推定します
  - 候補が複数あっても、最短 ancestry が等価なら共有文脈にまとめられます
  - `Auto infer` は既定値ですが、同じドロップダウンから特定 block や `Treat as include all` にいつでも切り替えられます
- `Treat as include all`
  - 複数 block の文脈を union として扱います
  - auto が保守的すぎるときに広く確認したい場合に使います
- 特定 block の明示選択
  - 同じドロップダウンから、auto がすでに一致していても直接選べます
  - auto が曖昧なときや、特定 pass に固定したいときに使います

strict `F12` と references は、曖昧な bridge を strict-ready と見なしません。auto 推定が曖昧なままなら、誤移動よりブロックが優先されます。

## 実際の確認順

1. 正しい host `.shader` を選ぶ
2. pass/program はまず `Auto infer` のまま確認する
3. hover、definition、references の結果を見る
4. まだ文脈が足りなければ `Treat as include all` を試す
5. 特定 pass だけ見たいときにだけ明示 block を選ぶ

## 関連ページ

- [Analyzer タブ: Direct HLSL Link と Direct Macro Link](?doc=intellisense-direct-links-and-macros)
- [General タブ: 精度モードと dimming](?doc=intellisense-general-tab)
- [General タブ: キャッシュと初期化](?doc=intellisense-cache-and-reset)
