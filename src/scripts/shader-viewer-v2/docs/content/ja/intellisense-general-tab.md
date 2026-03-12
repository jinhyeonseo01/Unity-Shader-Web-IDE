---
title: IntelliSense General タブガイド
summary: 精度向上モード、Background Precise Preparation、inactive branch の dimming を説明します。
section: intellisense
order: 21
---

# IntelliSense General タブガイド

[詳細設定インデックスに戻る](?doc=intellisense-detailed-settings)

このページでは、**General** タブの中でもプリプロセス精度と表示に関する項目だけを扱います。

[![General タブの前処理コントロール](/images/ide-help/intellisense/intellisense-general-preprocess.webp)](/images/ide-help/intellisense/intellisense-general-preprocess.webp)

このブロックには、enhanced-accuracy toggle、background precise warm-up、そして 2 種類の inactive-region dimming が含まれています。

## Enhanced Preprocess Trace Accuracy Mode

`Enhanced Preprocess Trace Accuracy Mode` を有効にすると、IDE は include、macro、active branch まで考慮した **高精度プリプロセススナップショット** を準備します。

有効時:

- hover、completion、signature help は fast 結果から precise 結果へアップグレードできます
- `F12` と `Shift+F12` は誤った branch や overload を避けるため strict precise 経路を待つことがあります
- inactive branch の dimming が実際の preprocess truth に近づきます

無効時:

- エディタはより軽く反応します
- include や macro が重いファイルでは精度が下がることがあります
- これは壊れた fallback ではなく、意図的な fast 経路です

## Background Precise Preparation

`Background Precise Preparation` は、ファイルを開いたあとや文脈が変わったあとに **先回りして precise warm-up を行うか** を制御します。

- On:
  - 読みながら裏で precise スナップショットを準備します
  - hover や navigation が早く precise lane に乗りやすくなります
- Off:
  - 必要になった瞬間にだけ準備します
  - 不要なバックグラウンド解析を減らしたいときに向いています

## inactive 領域の dimming

General タブには 2 種類の dimming があります。

- `Dim inactive preprocess and behavior`
  - inactive branch 内の識別子や振る舞い系 token を semantic token 基準で弱く表示します
- `Dim inactive branch regions`
  - inactive branch 全体を Monaco の range decoration で弱く表示します

前者は token 中心、後者は領域中心です。どちらも enhanced preprocess accuracy が有効なときに最も意味があります。

## まずここを調整するとよい場面

- include-heavy なファイルで hover が弱いなら、まず精度向上モードを確認する
- エディタが重いなら、精度向上モードを切る前に background preparation を見直す
- branch truth は正しいのに見た目だけ強すぎるなら、2 つの dimming を別々に調整する

## 関連ページ

- [Analyzer タブ: Host .shader と Pass / Program](?doc=intellisense-analyzer-host-pass)
- [Analyzer タブ: Direct HLSL Link と Direct Macro Link](?doc=intellisense-direct-links-and-macros)
- [General タブ: キャッシュと初期化](?doc=intellisense-cache-and-reset)
