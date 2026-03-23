---
title: IDE 概要
summary: Shader Viewer/Workspaces/Index/Graph を横断する利用フロー
section: overview
order: 10
---

# IDE 概要

この IDE は Unity 6 URP/Core のシェーダーソースを **ブラウザで探索** し、そのまま同じ UI の中で **Workspaces で編集実験** まで繋げるためのツールです。

- **Shader Viewer**: 参照用（読み取り専用）ファイルを素早く読み、定義/参照ナビゲーションで呼び出しの流れを追う
- **Workspaces**: ブラウザ内に仮想 `Assets/` ツリーを作り、ファイルを作成・編集して試す
- **Index**: プロジェクト全体のシンボル検索（定義へ最短でジャンプ）
- **Graph**: `#include` 関係をグラフで見て依存を把握
- **Documents**: ユーザーガイド（このドキュメント群）

## 3分で始める

1. `/ja/ide` を開き、上部タブの **Quick Start** から好きなファイルを開きます。
2. 識別子（関数/構造体/マクロ）の上にキャレットを置き、`F12`（定義へ移動）/ `Shift+F12`（参照を検索）を使います。
3. 変更したいときは **Workspaces** へ。新規作成するか、読み取り専用ファイルを `Localize To Workspace` でコピーします。
4. シンボルを「検索して」探したいときは **Index** で検索し、`Go to location` を押します。
5. include チェーンを追いたいときは **Graph**。左側 Files パネルでルートにしたいファイルを選びます。
6. 再現用 URL が欲しいなら右上の `Copy Link`、他サイトにそのまま貼れる iframe が欲しいなら `Copy Embed` を使います。
7. ファイルとして保存するなら `Export`（Workspaces は ZIP、Code は現在ファイル）。

## 各ページの役割

### Shader Viewer（コード閲覧）

- 組み込みファイルを読み取り専用で探索します。
- 読解に必要なナビゲーション（定義/参照/ホバー/シグネチャ）に集中します。
- 編集が必要なら Workspaces に `Localize` してから修正します。

### Workspaces（仮想 Assets 編集）

- ブラウザ内に `Assets/` ルートの仮想ファイルツリーを作ります。
- ファイル/フォルダ作成、移動、複製、ZIP のインポート/エクスポート、共有リンクによる再現ができます。
- 編集はモードが `Edit` のときだけ有効です。

### Index（シンボル検索）

- プロジェクトシンボル（関数/型/マクロ/値など）を検索します。
- 結果からコード位置へ素早くジャンプするためのページです。

### Graph（include グラフ）

- `#include` 関係をグラフで表示します。
- upstream/downstream を切り替えたり depth を調整して依存を理解します。

### Documents

- このユーザーガイド/FAQ です。
- 検索ボックスでドキュメントを素早く探せます。

## Copy Link vs Copy Embed vs Export vs Copy relative path

- `Copy Link`
  - 現在の表示状態を再現できる URL をコピーします。
  - Workspaces では圧縮した workspace スナップショットを URL に含められます（大きい workspace ほど URL が長くなります）。
- `Copy Embed`
  - IDE のコード領域だけを表示する `<iframe>` スニペットをコピーします。
  - コピーされる埋め込みは常に `embed=code&embedMode=readonly` です。
  - エディタに空でない選択範囲がある場合は、`startLine` / `endLine` も含めて、その行範囲だけを表示する埋め込みになります。
  - iframe の高さはコピー時点の表示行数から自動見積もりされ、長すぎる場合は上限で止めて iframe 内でスクロールします。
  - Workspaces では `Copy Link` と同じ圧縮 workspace スナップショットを含みます。大きい workspace は `Export ZIP` の方が安全です。
- `Export`
  - Code ページ: 現在のファイルをダウンロードします。
  - Workspaces ページ: workspace 全体を ZIP でダウンロードします。
  - Documents ページ: 現在のドキュメントを `.md` でダウンロードします。
- `Copy relative path`
  - include 用のパスを正確にコピーします。
  - Workspaces では `Assets/...` 形式でコピーされるため、そのまま `#include` に貼るのが安全です。

## Index ガイド（シンボルページ）

1. **Index** を開きます。
2. シンボル名の一部を入力します（大文字小文字は区別しません）。
3. 必要なら kind フィルタ（例: `function`, `struct`, `macro`）で絞り込みます。
4. シンボル名/位置/`Go to location` のいずれかをクリックするとコードへ移動します。
5. 結果が多すぎて truncated になる場合は、クエリや kind を絞ってください。

Tip:

- 「どのファイルにあるか分からない」場合、Index が一番早いことが多いです。

## Graph ガイド（include グラフ）

Graph は選択したルートファイルから include 関係を展開します。

### 1) ルートを変更する

- Graph ページで左側 Files パネルのファイルをクリックすると、それがルートになります。
- グラフ内のノードから `Set as root` を選んでルートを変えることもできます。
- 戻る/進むボタンでルート変更の履歴を移動できます。

### 2) 検索でルートを探す

- ルーペ（検索）でファイル検索パネルを開きます。
- パスで検索します（例: `Lit.shader`, `ShadowCasterPass.hlsl`）。
- タイプフィルタ（Shader/HLSL/Compute）で絞り込めます。

### 3) 方向と深さを調整する

- Direction:
  - `Downstream`: ルートが include する側（ルート -> 依存）
  - `Upstream`: ルートを include している側（ルートを呼び出す側）
- Depth:
  - 数値を上げるほど遠くまで展開します。
  - 大きすぎるグラフは性能のため truncated になることがあります。depth を下げ、より狭いルートを選んでください。

### 4) ノードからコードへジャンプする

- `Open in Shader Viewer` はそのファイルを Code ページで開きます。
- よくある流れ: Graph -> ノードを選ぶ -> そのままコードへ。

### 5) ノイズが多いとき

- `Reset` でコントロールを初期化します。
- Settings でレイアウトの力（center/repel/link/radial など）を調整できます。
- 一時的にノードを削除して見通しを良くできます（ルートは削除不可）。

## シンボル読込ステータスの見方

- `Loading symbols...`: バックグラウンドでシンボルを読込中です。
- `Symbol load failed...`: ネットワーク/キャッシュ要因で失敗し、複数ファイル IntelliSense が制限されることがあります。
- `Retry`: シンボル読込を再試行します。

## 保存/復元ルール（重要）

- Workspaces のファイルツリー/内容はブラウザストレージに保存されます（リロード後も残ることが多いです）。
- 開いているタブ/アクティブタブ/カーソル位置は「セッションスナップショット」として保存され、同じセッション内で復元されます。
- ただし URL deep link（`?file=&line=&col=`）や共有リンクの payload がある場合は、それが優先されます。

## 言語切り替え

- 右上の言語セレクターで `한국어` / `English` / `中文` / `日本語` を切り替えられます。
- 切り替え時も現在ページ（code/index/graph/docs）の文脈を維持します。
