---
title: IntelliSense キャッシュと初期化ガイド
summary: General タブ下段の symbol cache、highlight cache、reset actions を説明します。
section: intellisense
order: 24
---

# IntelliSense General タブ: キャッシュと初期化

[詳細設定インデックスに戻る](?doc=intellisense-detailed-settings)

このページでは、**General** タブ下段のメンテナンス領域を説明します。

[![General タブの cache コントロール](/images/ide-help/intellisense/intellisense-general-cache.webp)](/images/ide-help/intellisense/intellisense-general-cache.webp)

General タブ下段は、cache clear と reset actions のための領域です。

## Symbol cache

Symbol cache は、プロジェクト全体の symbol と index chunk をブラウザに保存し、毎回最初から取り直さなくするためのものです。

必要な理由:

- Index、Graph、複数ファイル hover、`F12`、references を早く復帰させるため
- hydration retry 時に、既に取得した chunk を再利用するため

削除すると:

- 保存済み symbol chunk と hydration checkpoint が消えます
- IDE は project symbol hydration をやり直します
- Index、Graph、複数ファイル IntelliSense が一時的に loading に戻ることがあります

## Highlight cache

Highlight cache は、persisted precise preprocess snapshot と関連 branch-analysis cache を消します。

必要な理由:

- include、macro、bridge 文脈が大きく変わり、完全な再計算が必要なとき
- highlight 結果が古い、または不自然に見えるとき

削除すると:

- precise preprocess cache が消えます
- active file と関連文脈が再計算されます
- precise analysis の loading popup が再び見えることがあります

## Reset Settings

Reset Settings は次を既定値に戻します。

- General タブのトグル
- 現在ファイルの analyzer bridge 設定
- Direct HLSL Link
- Direct Macro Link の preset と個別 macro 選択

つまり、現在ファイルの文脈を一番早く初期状態へ戻す方法です。

## 推奨される確認順

問題があるときは、通常この順番が最も効率的です。

1. **Host `.shader`** を正しく合わせる
2. まず pass/program を `Auto infer` のまま確認する
3. auto が弱い、または広すぎるなら `Treat as include all` や特定 block 選択を試す
4. まだ文脈が足りなければ `Direct HLSL Link` で補助 include を追加する
5. branch truth がまだ弱ければ `Direct Macro Link` で `Lit` preset や個別 macro を調整する
6. 状態がおかしいままなら cache clear や reset actions を使う

## 何を先に疑うべきですか？

### hover は弱いのに `F12` は動く

- まず best-effort precise と strict precise の差を疑ってください
- host bridge、Direct HLSL Link、Direct Macro Link が hover 側にも正しく載っているか確認してください
- highlight cache の削除は有効な再試行手段になりやすいです

### `F12` や references が完全にブロックされる

- strict root-complete がまだ終わっていない可能性があります
- bridge program resolution が曖昧なままかもしれません
- この場合は、誤った位置に飛ぶよりブロックが優先されます

### 特定 macro branch がずっとおかしい

次の順に確認するのがよいです。

- 選んだ host `.shader` は正しいか
- Direct Macro Link の preset は適切か
- custom 外部 keyword を追加する必要があるか

## 関連ページ

- [Analyzer タブ: Host .shader と Pass / Program](?doc=intellisense-analyzer-host-pass)
- [Analyzer タブ: Direct HLSL Link と Direct Macro Link](?doc=intellisense-direct-links-and-macros)
- [General タブ: 精度モードと dimming](?doc=intellisense-general-tab)
