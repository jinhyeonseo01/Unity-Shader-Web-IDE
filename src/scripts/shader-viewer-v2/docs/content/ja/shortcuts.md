---
title: 主要ショートカット
summary: よく使うキー操作と Workspaces 編集アクション
section: overview
order: 20
---

# ショートカットとコンテキストメニュー

この IDE は Monaco ベースなので、可能な範囲で VS Code スタイルのショートカットに寄せています。  
`Ctrl(Cmd)` は Windows/Linux では `Ctrl`、macOS では `Cmd` を意味します。

## よく使うもの

- 定義/参照: `F12`, `Shift+F12`, `Alt+F12`（Peek）
- 補完: `Ctrl(Cmd)+Space`
- 検索/移動: `Ctrl(Cmd)+F`, `Ctrl(Cmd)+G`, `Alt+Left/Right`
- タブ: `Ctrl(Cmd)+W`
- 保存/エクスポート: `Ctrl(Cmd)+S`（セッションスナップショット）, `Ctrl(Cmd)+Shift+S`（Export）

## 定義/参照（コードエディタ）

- `F12`: 定義へ移動（Go to Definition）
- `Shift+F12`: 参照を検索（Find References）
- `Alt+F12`: Peek Definition（その場でプレビュー）
- `Ctrl(Cmd)+Click`: マウスで定義へ移動
- `Ctrl(Cmd)+Enter`: 定義へ移動の代替（ブラウザが `F12` を奪う場合に便利）
- `Alt+Left` / `Alt+Right`: 戻る / 進む（ナビゲーション履歴）

## 検索と編集（コードエディタ）

- `Ctrl(Cmd)+F`: 検索
- `Ctrl(Cmd)+H`: 置換（Workspaces の Edit モードのみ）
- `Ctrl(Cmd)+/`: 行コメント切り替え（Edit モードのみ）
- `Alt+Up / Alt+Down`: 行移動（Edit モードのみ）
- `Alt+Shift+Up / Alt+Shift+Down`: 行複製（Edit モードのみ）
- `Ctrl(Cmd)+Shift+K`: 行削除（Edit モードのみ）
- `Ctrl(Cmd)+Z`: Undo（Edit モードのみ）
- `Ctrl(Cmd)+Shift+Z` または `Ctrl(Cmd)+Y`: Redo（Edit モードのみ）

読み取り専用コンテキスト（組み込み Shader Viewer ファイル）では、編集系ショートカットは意図的に無視されます。

## Files パネル（Workspaces ツリー）専用

これらは Workspaces ページで、かつ Files パネルにフォーカスがあるときに動きます。

- `F2`: リネーム
- `Delete` / `Backspace`: 削除（確認あり）
- `Ctrl(Cmd)+C`: コピー
- `Ctrl(Cmd)+X`: 切り取り
- `Ctrl(Cmd)+V`: 貼り付け
- `Ctrl(Cmd)+D`: 複製
- `Ctrl(Cmd)+Shift+C`: 相対パスをコピー（`Assets/...`）

Tip:

- ドラッグ&ドロップでも移動できます。
- 複数選択はできますが、ショートカットは現在の主選択（アンカー）に適用されます。

## エクスポートと共有

- `Ctrl(Cmd)+Shift+S`: 現在ページに応じてエクスポート
  - Workspaces: ZIP
  - Code: 現在ファイル
  - Documents: 現在ドキュメント（.md）
- 右上の `Copy Link`: 現在の表示状態を再現する URL をコピー
  - Workspaces のリンクは圧縮した workspace スナップショットを含められます。

## ズーム

- `Ctrl(Cmd)++`: 拡大
- `Ctrl(Cmd)+-`: 縮小
- `Ctrl(Cmd)+0`: リセット
- `Ctrl(Cmd)+マウスホイール`: エディタ上でズーム（ポインタがエディタ上のとき）

## 右クリックメニュー

### コードエディタ（定義/参照）

- コード上で右クリックし、Go to Definition / Find References を使えます。
- 実行前に「クリックしたトークン位置へキャレットを同期」するため、右クリックした対象に対して動作します。

### ファイルタブ / ファイルリスト（ファイル操作）

タブやファイル項目を右クリックすると、次の操作ができます。

- `Copy relative path`
- `Export file`
- `Localize To Workspace`（読み取り専用ファイルを Workspaces にコピー）

### Workspaces ツリー（ファイル/フォルダ操作）

- 右クリックで作成/複製/リネーム/削除、パスコピー、cut/paste、折りたたみ/展開などができます。

## 注意

- ブラウザ/OS のグローバルショートカットが IDE より優先されることがあります（特に `F12`）。`Ctrl/Cmd+Enter` や右クリックメニューを代替として使ってください。
