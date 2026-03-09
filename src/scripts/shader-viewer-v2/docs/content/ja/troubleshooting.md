---
title: トラブルシューティング FAQ
summary: シンボル読み込み失敗、ハイライト、共有リンク問題への対応
section: support
order: 10
---

# トラブルシューティング FAQ

このページは「症状 → 確認 → 対応」の流れでまとめます。

## 1) `Symbol load failed` または `Loading symbols...` が出る

症状:

- ツールバーにシンボル読込のバッジ（失敗/進行中）が表示される
- Index/Graph を含む複数ファイル IntelliSense が弱く感じる

対応:

1. ツールバーの `Retry` を押す
2. 少し待って Index/Graph が表示できるか確認
3. 必要ならリロードして再試行

補足:

- ローダーは一時的な失敗に対して bounded retries と cache fallback を使います。

## 2) Index の検索結果が空、または少なすぎる

確認:

- まだシンボル読込中ではないか（ツールバーのバッジ）
- kind フィルタが絞りすぎていないか

対応:

1. 読込完了を待ってから再検索
2. kind を `all` にしてクエリを簡単にする
3. `Retry` を押して再確認

## 3) Graph が空、またはルートが変わらない

確認:

- Graph のルートは左側 Files パネルで選択したファイルで決まります
- Graph ステータスに `No graph data` が出ていないか

対応:

1. 左側 Files パネルでルートにしたいファイルを先にクリック
2. Graph の検索パネル（ルーペ）からファイルを探してルートに設定
3. リロードして再試行

補足:

- グラフが大きいと性能のため truncated になることがあります。depth を下げ、より狭いルートを選んでください。

## 4) 定義へ移動（`F12`）が動かない/変な場所へ飛ぶ

確認:

- キャレットが識別子トークン上にある（コメント/文字列内ではない）
- 非アクティブなプリプロセッサ分岐にいない
- シンボル読込が完了している（少なくとも失敗していない）

対応:

1. `Ctrl/Cmd+Enter`（代替）や右クリックメニューを使う
2. Index でシンボルを検索して位置へジャンプする
3. `Retry` を押して再試行

Tip:

- ブラウザが `F12` を DevTools に割り当てている場合があります。`Ctrl/Cmd+Enter` が一番早い代替です。

## 5) Workspaces で編集できない

確認:

- モードが `Edit` になっている
- 編集しているファイルが workspace ファイル（組み込み read-only ではない）

対応:

- 組み込みファイルは `Localize To Workspace` してから編集します。

## 6) 共有リンクで期待した状態が再現されない

可能性:

- URL が途中で切れた、またはエンコードが変わった（長い URL を短縮するメッセンジャーが多い）
- ブラウザの長い URL 制限

対応:

1. 元の完全な URL を共有し直す（省略なし）
2. workspace payload が大きい場合は ZIP export/import を使う

## 7) ZIP の import/export が想定と違う

確認:

- Workspaces は対応拡張子のみを取り込みます（`.hlsl/.hlsli/.cginc/.shader/.urtshader/.compute/.txt`）
- import 時に拡張子選択プロンプトが出ます。期待した拡張子を選んだか確認

重要:

- import は同じパスの既存ファイルを上書きします。
- export した ZIP は内部で `Assets/` プレフィックスが外れます（例: `Assets/Shaders/Foo.hlsl` -> `Shaders/Foo.hlsl`）。
  - import すると `Assets/` 配下へ正規化されます。

## 8) `Copy relative path` が想定の形にならない

説明:

- Workspaces では `Assets/...` 形式でコピーされます（include に推奨）。
- 組み込み viewer ファイルは `<URP>/...` のような file-id 表記がコピーされることがあります（参照用識別子）。

対応:

- include 文字列を作りたい場合、Localize するか Workspaces 内で作成してから、Workspaces ツリーでパスをコピーしてください。

## 9) Graph/Index からのジャンプ先が変/違う

確認:

- 対象ファイルが現在の manifest に存在するか
- locale のルートが混ざっていないか（`/ide` と `/ja/ide` など）

対応:

1. 同じ locale ルートでやり直す
2. Files パネルで対象ファイルを先に開いてからジャンプする
