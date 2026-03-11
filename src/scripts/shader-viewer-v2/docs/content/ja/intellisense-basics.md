---
title: IntelliSense 基本
summary: 精度向上フローとハイライト/プリプロセッサ注意点
section: intellisense
order: 10
---

# IntelliSense 基本ガイド

ここでの IntelliSense は **現在ファイルの解析** + **バックグラウンドでのプロジェクトシンボル読込（hydration）** + **include グラフ文脈** の組み合わせです。  
最初は lexical highlighting だけに見えることがありますが、シンボルが揃うと複数ファイルをまたぐ補完/定義移動/診断がより正確になります。

## できること

- 補完: `Ctrl/Cmd+Space`
- Hover / Signature Help
- 定義へ移動: `F12`（代替: `Ctrl/Cmd+Enter`）
- 参照検索: `Shift+F12`
- Diagnostics（主に Workspaces の Edit モードで有効）
- セマンティックハイライト（semantic tokens）

## 精度が上がる順番

1. lexical highlighting が即時に表示されます。
2. プロジェクトシンボルがバックグラウンドで読み込まれます。
3. 読込後、semantic tokens/diagnostics が再計算されます。
4. この段階から複数ファイルの補完/定義移動がより正確になります。

## 高精度モードの動作

- ファイルオープンは常に先に完了します。高精度な include-aware 解析が終わる前でもエディタはすぐ使えます。
- 高精度モードでは、アクティブファイルの高精度プリプロセススナップショットをバックグラウンドで先に準備できます。
- Hover / completion / signature help は fast 結果を先に返しつつ、裏で precise 追跡を続ける progressive フローになりました。
  - fast 結果が先に出た場合は、ポップアップの近くに現在の追跡状態が表示されます。
  - 後から precise 結果が準備できたら、同じインタラクションを再トリガーしてより正確な結果に置き換えます。
  - precise ルートを使えなかった場合は、現在の結果を保ったまま状態表示が `Fast モード` で確定します。
- `F12` / `Shift+F12` は enhanced accuracy mode が有効なときだけ precise ナビゲーションを優先し、必要な場合は短いポップアップを出して高精度スナップショットを待ちます。
- enhanced accuracy mode が無効なときは Hover / completion / signature help / definition / references のすべてが意図的に fast ルートを使い、この場合は fallback 扱いになりません。
- Highlight パネルの `バックグラウンド精密準備` で open/edit 後の自動準備を切り替えられます。

## 定義/参照ナビゲーションが安定する3条件

次の条件が揃うと安定しやすいです。

1. シンボル読込が完了している（または関連ファイルが開かれて文脈がある）
2. include の文字列が実在ファイルと一致している
3. キャレットが識別子トークン上にある（コメント/文字列/非アクティブ分岐ではない）

Workspaces ではパスコピーを使うのが、include のタイプミスを避ける一番簡単な方法です。

## 右クリックの「Go to Definition」が F12 と同じに見える理由

Monaco の標準コンテキストメニューに加えて、この IDE は次を保証します。

- 右クリックしたトークン位置へキャレットを先に同期する
- 定義/宣言系アクションは `F12` と同じナビゲーション経路を使う

そのため、キャレットが別の場所にあっても「右クリックしたシンボル基準」で動作します。

## `.shader` の注意点（ShaderLab + 埋め込み HLSL）

`.shader` は ShaderLab のホスト構文と、埋め込み HLSL ブロック（`HLSLPROGRAM/ENDHLSL`）が混在します。

- HLSL の診断（未定義シンボルなど）は、埋め込み HLSL ブロック範囲の中だけで評価されます。
- ShaderLab 側の行は HLSL 診断の対象外です（誤検出を避けるため）。

診断が「出ていない」ように見える場合、まず HLSL ブロック内にいるか確認してください。

## ハイライトが弱く見えることがある理由

- シンボル読込がまだ実行中、または失敗している
- プリプロセッサが多い（`#if`, `#ifdef`, `defined(...)`）
- トークンがコメント/文字列内にある
- 難しい箇所で parser が degraded mode になっている

lexical 表示と基本ナビゲーションは維持されます。セマンティック機能は保守的に見えることがあります。

## プリプロセッサとマクロの注意

- アクティブな project/include 文脈でマクロを確認できない場合、セマンティック分類は保守的になります。
- 同じ名前でも、アクティブ/非アクティブ分岐で結果が違って見えることがあります。
- シンボル読込の状態がずれている場合は `Retry` を使い、必要なら Workspaces で include/macro 文脈を整理してください。

## シンボル読込が失敗したら

1. ツールバーの `Retry` を押します。
2. 更新後に Index/Graph が表示できるか確認します。
3. 必要ならリロードして再試行します。

ローダーは一時的な失敗に対して bounded retries と cache fallback を使います。

## Workspaces で精度を上げるヒント

- include パスを一貫させてください。
  - Workspaces の `Copy relative path` は `Assets/...` をコピーするため、include 文字列として最も安全です。
- 正しい拡張子（`.hlsl`, `.hlsli`, `.shader`, `.compute`）を使ってください。
- 大きな編集の後は `Ctrl/Cmd+S` を押すと、更新反映と診断の安定に役立つことがあります。
- `F12` がブラウザに奪われる場合は `Ctrl/Cmd+Enter` や右クリックメニューを使ってください。
