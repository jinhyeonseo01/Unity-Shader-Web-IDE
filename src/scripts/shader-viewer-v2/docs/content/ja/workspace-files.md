---
title: 仮想ワークスペースガイド
summary: Assets ルート編集、Localize、ZIP/共有リンク
section: workspace
order: 10
---

# Workspaces（仮想 Assets）ガイド

Workspaces はブラウザ内に **仮想 `Assets/` プロジェクトツリー** を作り、シェーダーを安全に試すための領域です。  
実際の Unity プロジェクトを触らずに include/定義移動/診断を使って反復できます。

## どこに保存されますか？

- workspace のフォルダ/ファイル/内容はブラウザストレージ（LocalStorage）に保存されます。
- 開いているタブやカーソル位置などの UI 状態はセッションスナップショット（SessionStorage）として保存されます。
- サイトデータを消すと両方消えます。重要な状態は `Export ZIP`、`Copy Link`、`Copy Embed` で残してください。

## 開始手順

1. 上部タブから **Workspaces** を開きます。
2. 左側 Files パネルの `New Folder` / `New File` で作成します。
3. 編集前にモードが `Edit` になっているか確認します（`View` の場合は編集できません）。
4. 共有/保管が必要なら `Export ZIP`、`Copy Link`、`Copy Embed` を使います。

## 作成できる拡張子（対応一覧）

Workspaces は次の拡張子のみを保存/ZIP 取り込み対象として扱います。

- `.hlsl`, `.hlsli`, `.cginc`
- `.shader`, `.urtshader`
- `.compute`
- `.txt`

## 新規ファイルテンプレート（自動挿入）

新規作成時はまずテンプレートを選び、そのテンプレートに応じて拡張子と初期内容が決まります。

- `.shader`
  - `.shader（URP forward starter）`
  - Unity 6.5 / URP 17.5 の forward-only 基本 Pass セットを含みます:
    - `UniversalForwardOnly`, `ShadowCaster`, `DepthOnly`, `DepthNormalsOnly`, `Meta`
  - `_CLUSTER_LIGHT_LOOP` と組み込み helper pass を使い、URP の Pass 契約抜けを最初から減らします。
  - `UniversalGBuffer`、`MotionVectors`、`XRMotionVectors`、`Universal2D` は既定で抱え込まず、必要なときだけ後から追加する方針です。
  - `.shader（uGUI Image / Canvas UI）`
  - `Image` / `CanvasRenderer` 向けの UI 専用 ShaderLab 構造で始まります。
  - 次を含みます:
    - `Mask` 用 stencil property
    - `RectMask2D` 用 `UNITY_UI_CLIP_RECT`
    - `UNITY_UI_ALPHACLIP`
    - `ZTest [unity_GUIZTestMode]`
  - `.shader（URP Fullscreen Blit / PostFX）`
  - URP のフルスクリーン効果向け blit shader として始まります。
  - `_BlitTexture`、`_BlitScaleBias`、フルスクリーントライアングル経路を使うので、`Full Screen Pass Renderer Feature` や `AddBlitPass` ワークフローにそのまま合わせやすいです。
  - `.shader（URP Particles Unlit）`
  - パッケージの `ParticlesUnlit.shader` 構造に沿って始まります:
    - パーティクル blend/state property
    - `ParticlesUnlitInput.hlsl`
    - `ParticlesUnlitForwardPass.hlsl`
    - depth / depth-normals pass
- `.urtshader`
  - Unity 6.5 / URP 17.5 の Unified RT wrapper 形状で始まります:
    - `#pragma only_renderers`
    - `UNIFIED_RT_GROUP_SIZE_*`
    - `UNIFIED_RT_RAYGEN_FUNC`
    - 同じフォルダの `.hlsl` include
- `.hlsl (URP helper include)`
  - `Core.hlsl` + `Lighting.hlsl` と Unity 6.5 / URP 17.5 基準のメインライト helper から始まります。
- `.hlsl (Shader Graph Custom Function)`
  - Unity 6.5 Shader Graph の File モード custom function テンプレートとして始まります。
  - 次の構造を含みます:
    - `SHADERGRAPH_PREVIEW`
    - `{Name}_float`
    - `{Name}_half`
  - ファイル冒頭コメントで、Shader Graph ノード `Name` と関数ベース名を揃える方法を案内します。
- `.hlsli`
  - 再利用しやすい surface struct と小さな lighting helper 向けの include-guard 付き共有テンプレートです。
- `.cginc`
  - `fixed` / `fixed3` ベースのレガシー寄り helper 骨組みを include guard 付きで入れます。
- `.compute`
  - 小さいながらすぐ試せる `CSMain` RWTexture カーネルサンプルです。
- `.txt`
  - 空の状態で始まります。

## Files ツリー操作（マウス/キーボード）

Files パネルでファイル/フォルダを選択して:

- `F2`: リネーム
- `Delete` / `Backspace`: 削除（確認あり）
- `Ctrl/Cmd+C`: コピー
- `Ctrl/Cmd+X`: 切り取り
- `Ctrl/Cmd+V`: 貼り付け
- `Ctrl/Cmd+D`: 複製
- `Ctrl/Cmd+Shift+C`: 相対パスをコピー（Workspaces では `Assets/...` がコピーされます）

マウス:

- ドラッグ&ドロップで移動
- 右クリックでコンテキストメニュー

注意:

- ルートの `Assets` フォルダはリネーム/削除できません。
- `Ctrl/Cmd`（トグル）と `Shift`（範囲）で複数選択できます。選択数はバッジで表示されます。
  - コンテキストメニューとショートカットは、現在の主選択（アンカー）に適用されます。

## 組み込みファイルを編集したいとき: Localize To Workspace

Shader Viewer の組み込みファイルは読み取り専用です。編集したい場合:

1. Code ページでファイルタブ（または Files リストの項目）を右クリックします。
2. `Localize To Workspace` を選びます。
3. `Assets/Localized/...` 配下にコピーされ、Workspaces が開きます。

例:

- `<URP>/Shaders/Lit.shader` -> `Assets/Localized/URP/Shaders/Lit.shader`

Tip:

- Localize は安全装置です。元の読み取り専用ファイルを保持したまま、コピーで実験できます。

## include: パスミスを避ける

Workspaces ではツリーに表示されるパスをそのまま使うのが一番安全です。

- Workspaces でファイルを右クリック -> `Copy relative path`
  - `Assets/Shaders/MyCommon.hlsl` がコピーされます。
  - `#include "Assets/Shaders/MyCommon.hlsl"` として貼り付けると、タイプミスや大文字小文字の揺れを防げます。
- Workspace ファイル同士の相対 include（`./` や `../`）も解決されます。
  - 例: `Assets/Shaders/A/Foo.hlsl` から `Assets/Shaders/Common.hlsl` を include:  
    `#include "../Common.hlsl"`

include の書き方を統一すると、補完/定義移動の精度が安定します。

## ZIP をエクスポート（Export ZIP）

workspace を保存したり別環境へ渡したいときに使います。

- ボタン: `Export ZIP`（または上部の `Export`）
- ショートカット: `Ctrl/Cmd+Shift+S`（Workspaces ページ）

挙動:

- workspace の全ファイルを ZIP でダウンロードします。
- ZIP 内のパスは `Assets/` プレフィックスが外れます。
  - `Assets/Shaders/Foo.hlsl` -> `Shaders/Foo.hlsl`

ファイル名:

- `<viewer-version>-workspace-YYYY-MM-DD-HH-MM-SS.zip`

## ZIP を読み込む（Load ZIP）

1. `Load ZIP` を押して ZIP を選びます。
2. インポートする拡張子を尋ねるプロンプトが出ます。
   - `all` または `hlsl,hlsli` のようにカンマ区切りで入力します。
3. 選択した拡張子のファイルだけが作成/更新されます。

重要:

- 対応拡張子のみをインポートします。
- 同じパスの既存ファイルは上書きされます。
- ZIP エントリは自動的に `Assets/` 配下に正規化されます（レガシーの `workspace/` ルートも認識します）。

## Copy Link / Copy Embed: 再現できる状態を共有する

`Copy Link` は現在の表示状態を再現する URL をコピーします。

- `Copy Embed` はコード領域だけを描画する `<iframe>` スニペットをコピーします。
- Workspaces では `Copy Link` と `Copy Embed` のどちらも圧縮した workspace スナップショットを含められます。
- コピーされる埋め込みは既定で `embed=code&embedMode=readonly` を使います。
- エディタに空でない選択範囲がある場合、`Copy Embed` は `startLine` / `endLine` も含めて、その行範囲だけを表示します。
- iframe の高さはその選択行数または現在ファイルの行数から計算され、長すぎる場合は上限で止めて iframe 内スクロールに切り替わります。
- `embedMode=editable` は `/ide/workspaces/` でのみ意味があり、`/ide/` では手動で付けても読み取り専用のままです。
- workspace が大きいと URL や iframe スニペットが長くなり、メッセンジャー/ブラウザで途中が切れることがあります。
  - その場合は ZIP の export/import がより安全です。
