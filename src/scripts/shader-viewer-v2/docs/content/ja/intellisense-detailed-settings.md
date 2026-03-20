---
title: IntelliSense 詳細設定ガイド
summary: 詳細設定ガイドをトピック別の小さなページに分けたインデックスです。
section: intellisense
order: 20
---

# IntelliSense 詳細設定ガイド

このページは、右上の **Detailed Settings** ボタンから開く IntelliSense 設定ポップオーバーの案内ページです。  
スクリーンショットはすべて **英語 UI 基準** で統一してあり、クリックすると拡大表示できます。

[![詳細設定 General タブ](/images/ide-help/intellisense/intellisense-settings-general.webp)](/images/ide-help/intellisense/intellisense-settings-general.webp)

General タブでは、プリプロセス精度、ハイライト表示、キャッシュと設定管理を扱います。

[![詳細設定 Analyzer タブ](/images/ide-help/intellisense/intellisense-settings-analyzer.webp)](/images/ide-help/intellisense/intellisense-settings-analyzer.webp)

Analyzer タブでは、現在の `.hlsl` をどの `.shader` / pass 文脈で解釈するかを決めます。

## トピック別に読む

長い 1 ページを一気に読む代わりに、次の小さなページから必要なものを選んでください。

- [General タブ: 精度モードと dimming](?doc=intellisense-general-tab)
- [Analyzer タブ: Host .shader と Pass / Program](?doc=intellisense-analyzer-host-pass)
- [Analyzer タブ: Direct HLSL Link と Direct Macro Link](?doc=intellisense-direct-links-and-macros)
- [General タブ: キャッシュと初期化](?doc=intellisense-cache-and-reset)

## Detailed Settings はいつ使うべきですか？

特によく使う場面は次のとおりです。

- hover / F12 / Shift+F12 の結果が期待と違うとき
- 現在の `.hlsl` が特定の `.shader` pass の中でしか意味を持たないとき
- `#if`, `#ifdef`, `defined(...)` が複雑に絡んでいるとき
- URP 側の外部注入 macro に近い branch truth を見たいとき

要するに、このポップオーバーは **今見ているファイルをどの文脈で解釈するか** を IDE に教える場所です。

## すぐ読むべきページ

今の症状に合わせて先に読むページを選ぶと分かりやすいです。

- hover が弱い、または inactive 領域の見え方がおかしい  
  [General タブ: 精度モードと dimming](?doc=intellisense-general-tab)
- standalone `.hlsl` に正しい host `.shader` や pass が必要  
  [Analyzer タブ: Host .shader と Pass / Program](?doc=intellisense-analyzer-host-pass)
- macro branch がまだおかしい  
  [Analyzer タブ: Direct HLSL Link と Direct Macro Link](?doc=intellisense-direct-links-and-macros)
- 状態が古い、または既定値へ戻したい  
  [General タブ: キャッシュと初期化](?doc=intellisense-cache-and-reset)

## 推奨順序

問題があるときは、通常この順番が最も効率的です。

1. まず **Host `.shader`** を正しく合わせる
2. pass/program は最初 `Auto infer` のままにしつつ、同じドロップダウンから特定 block や `Treat as include all` に切り替えられます
3. auto が弱いなら program 範囲を広げるか特定 block に固定する
4. それでも足りないときだけ `Direct HLSL Link` を追加する
5. branch truth が弱いなら `Direct Macro Link` を調整する
6. 文脈が正しいのに状態が怪しい場合だけ cache clear や reset を使う

## まとめ

- **General タブ**: プリプロセス精度、dimming、キャッシュ、初期化
- **Analyzer タブ**: host `.shader`、pass/program、direct link、macro 文脈
- **読み方**: 今の問題に合う小ページから読むのが最短です
