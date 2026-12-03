---
title: ワークスペース
summary: ブラウザ内の仮想 Assets フォルダーでシェーダーを書いて変更する
section: workspace
order: 10
updated: 2026-12-03
aliases: [workspace-files]
---

**ワークスペース** は、シェーダーを書くための仮想の `Assets/` フォルダーをブラウザの中に用意します。パッケージのシェーダーを include すれば、定義へ移動、ホバー、補完、キーワードの解析が Shaders ページと同じように使えます。実際の Unity プロジェクトには何も触れません。

[![ワークスペースでシェーダーを編集する画面](/images/ide-help/workspaces.webp)](/images/ide-help/workspaces.webp)

## 始め方

1. 上部メニューから **ワークスペース** を開きます。
2. Files パネルの見出しの **ファイルを作成**・**フォルダーを作成** ボタンか、フォルダーの右クリックで作ります。ツリーの中で名前を入力して `Enter`、`Esc` で取り消します。
3. ツールバーのモードが **編集** ならすぐにファイルを変更できます。**表示** は読み取り専用です。
4. 変更は入力に合わせてブラウザに保存されます。`Ctrl(Cmd)+S` で今の状態をすぐ保存します。

## 複数のワークスペース

`Assets` 行の右にあるワークスペース名を押すとワークスペースメニューが開きます。ワークスペースを選ぶと切り替わり（開いているものにチェック）、作成・名前の変更・削除もここで行います。ワークスペースは必ず一つは残ります。

## ファイルテンプレート

| テンプレート | 最初の内容 |
|---|---|
| `.shader`（URP Unlit） | `.shader` の既定値。URP Unlit.shader の構成に沿ったアンリットシェーダー（テクスチャ、カラー、アルファクリップ、フォグ、DepthOnly と DepthNormalsOnly の Pass） |
| `.shader`（URP Simple Lit・Blinn-Phong） | 影、追加ライト、プローブ GI を受けるライティングシェーダーと、ShadowCaster、DepthOnly、DepthNormalsOnly、Meta の Pass |
| `.shader`（uGUI Image / Canvas UI） | Mask のステンシル、`UNITY_UI_CLIP_RECT`、`UNITY_UI_ALPHACLIP` を扱う UI シェーダー |
| `.shader`（URP Fullscreen Blit / PostFX） | Core の `Blit.hlsl`（`Vert`、`_BlitTexture`）を使うフルスクリーンエフェクト |
| `.shader`（URP Particles Unlit） | 頂点カラー、ブレンドモード、フォグ、ソフトパーティクルをファイル内に直接書いたパーティクルシェーダー |
| `.urtshader`（Unified RT wrapper） | Unified Ray Tracing のエントリーポイントと、その横の `.hlsl` include |
| `.hlsl`（URP helper include） | `Core.hlsl` と `Lighting.hlsl` を使うメインライトのヘルパー |
| `.hlsl`（Shader Graph Custom Function） | Shader Graph の File モードのカスタム関数（`_float` と `_half`） |
| `.hlsli` / `.cginc` | include guard 付きの共有ヘルパー |
| `.compute`（RWTexture kernel） | `CSMain` カーネルの例 |
| `.txt` | 空のファイル |

保存できるのは `.shader`、`.urtshader`、`.hlsl`、`.hlsli`、`.cginc`、`.compute`、`.txt` ファイルで、これらの拡張子がない名前には `.hlsl` が付きます。**新しいファイル** は入力した拡張子の既定のテンプレートで始まります。右クリックメニューの **テンプレートから新規作成** は上のどのテンプレートからでも始められ、テンプレートのファイル名が変更しやすいよう選択されています。

## ファイルツリーの操作

Files パネルにフォーカスがあるとき：

- `F2` でその場で名前を変更（拡張子の前の部分が選択されます）、`Delete` か `Backspace` で削除（確認のあと）。
- `Ctrl(Cmd)+C` / `X` / `V` でコピー・切り取り・貼り付け、`Ctrl(Cmd)+D` で複製。
- `Ctrl(Cmd)+Shift+C` で相対パス（`Assets/...`）をコピー。
- ドラッグ＆ドロップで移動します。コンテキストメニューには新しいファイル、テンプレートから新規作成、新しいフォルダー、切り取り、コピー、貼り付け、複製、相対パスをコピー、名前を変更、削除、すべて折りたたむ、すべて展開があります。
- `Ctrl(Cmd)` と `Shift` で複数の項目を選べます。ショートカットとメニューのコマンドは最後に選んだ項目に働きます。

`Assets` ルートは名前の変更も削除もできません。

## パッケージのファイルを変更する — Localize To Workspace

Shaders ページのファイルは読み取り専用です。タブか一覧のファイルを右クリック → **Localize To Workspace** で、`Assets/Localized/...` の下にコピーしてワークスペースへ切り替えます。たとえば `<URP>/Shaders/Lit.shader` は `Assets/Localized/URP/Shaders/Lit.shader` になります。元のファイルはそのままで、コピーで試します。

## include のパス

- パッケージのファイルは Unity と同じパスで include します：`#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Lighting.hlsl"`。
- ワークスペースのファイル同士は相対パス（`#include "ToonLighting.hlsl"`、`"../Common.hlsl"`）か `Assets/...` のパスを使います。ツリーの **Copy Relative Path** で正確なパスが得られます。

## ZIP の書き出しと読み込み

- **ZIP エクスポート**（エクスプローラーの **⋯** メニュー）：ワークスペース全体を ZIP でダウンロードします。ZIP 内のパスには `Assets/` が付きません。
- **ZIP を読み込む**（エクスプローラーの **⋯** メニュー）：ZIP を選び、読み込むファイルの種類を選びます。同じパスのファイルは上書きされます。

## リンクや埋め込みで共有する

ワークスペースでは、**リンクをコピー** と **埋め込みをコピー** がワークスペースのファイルを圧縮してアドレスに入れるので、開いた人は同じファイルを受け取ります。埋め込みは既定で読み取り専用です。アドレスに `embedMode=editable` を加えると、ワークスペースの埋め込みを編集可能にできます。大きなワークスペースはアドレスが長くなり、チャットアプリで切れることがあるので、その場合は ZIP を送ってください。
