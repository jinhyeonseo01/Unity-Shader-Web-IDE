---
title: アナライザーとキーワード
summary: ホストシェーダーと Pass、レンダリング環境、プリセットと個別キーワード、薄く表示されるコード
section: analysis
order: 10
updated: 2026-12-09
aliases: [intellisense-analyzer-host-pass, intellisense-direct-links-and-macros, intellisense-detailed-settings]
---

Unity のシェーダーは、キーワードの組み合わせごとに別々にコンパイルされます。`#pragma multi_compile _ _MAIN_LIGHT_SHADOWS_CASCADE` のように宣言されたキーワードがオンかどうかで、どの `#if` ブロックが入り、どれが外れるかが決まります。IDE は選んだキーワードで `#if` を評価し、**コンパイルされないブロックを薄く表示** します。定義へ移動やホバーも、オンになっている分岐に従います。

[![今のキーワードではコンパイルされない #if ブロックが薄く表示される](/images/ide-help/inactive-code.webp)](/images/ide-help/inactive-code.webp)

そのキーワードを選ぶ場所が **アナライザー** です。

## アナライザーを開く

- 左レールの **アナライザー** ボタン（虫めがね）。サイドパネルに開き、もう一度押すと閉じます。狭い画面ではボタンがエディターツールバーの左端にあり、アナライザーはエディターの上にドロワーとして開きます。
- パネル上部の **非アクティブなコードを暗く表示** スイッチは [表示設定](?doc=display-settings) と同じ設定です。キーワードを変えながらすぐにオン・オフできます。

[![アナライザーパネル](/images/ide-help/analyzer.webp)](/images/ide-help/analyzer.webp)

## ホスト .shader と Pass

`.hlsl` ヘッダーは自分だけではキーワードを知りません。キーワードを宣言するのは、それを include するシェーダーの Pass です。

- **Host .shader**：このヘッダーを使うシェーダーです。ファイルを開いたときに選ばれます。たとえば `LitForwardPass.hlsl` には `Lit.shader` が選ばれます。
- **Pass / Program Scope**：既定は **Auto infer** で、このファイルを include する Pass を見つけます（`Auto inferred: HLSLPROGRAM 113-190`）。一覧から別のブロックを選ぶと、その Pass でこのファイルを解析します。
- 下の青いボックスは、このファイルが今どの文脈で解析されているかをまとめたものです。
- `.shader` ファイルは自分の Pass を持っているので、ホストは要りません。

## レンダリング環境

**マクロ接続** ボックスの **プリセット · レンダリング環境** タブの下側にある **レンダリング環境** では、Unity の URP Asset インスペクターと同じ考え方で設定を選びます。IDE はその設定でオンになる URP キーワードとプラットフォームの define で解析します。

- **プラットフォーム**：ビルド先のグラフィックス API（D3D11、Vulkan Android、Metal iOS……）。プラットフォームごとに Unity が加える define（`SHADER_API_*`、`UNITY_NO_DXT5nm` など）が変わります。直接測定できなかったプラットフォームには **推定** と表示されます。
- **環境プリセット**：URP テンプレートの **PC Forward+**（PC_RPAsset）、同じアセットのレンダリングパスだけを変えた **PC Forward**・**PC Deferred**・**PC Deferred+**、**Mobile Forward**（Mobile_RPAsset）、URP キーワードをすべてオフにする **オフ**。下の値を一つでも変えると **カスタム** になります。シーンの前提、プラットフォーム、Player · Graphics の設定はそのままです。
- **Rendering / Lighting / Shadows / Renderer Features / Other**：URP Asset とレンダラーの設定です。レンダリングパス（Forward、Forward+、Deferred、Deferred+）、追加ライト、シャドウカスケード、SSAO、デカールなど。
- **Player · Graphics**：カラースペースや法線マップのエンコードなど、キーワードではないエンジン設定。
- **シーンの前提**：設定だけでは決まらないもの。メインライトが影を落とすか、ライトにクッキーがあるか、Mixed ライトのライティングモード、フォグなど。

下の要約には、この環境が Forward Pass でオンにするキーワードが並びます。キーワードにカーソルを合わせると、どの設定がオンにしたかが分かります。GBuffer や DepthNormals などのほかの Pass は、それに合ったキーワードで解析されます（たとえば Deferred は `_RENDER_PASS_ENABLED` を GBuffer Pass でだけオンにします）。

環境が決めるキーワードを **個別マクロ** タブでオン・オフすると、**上書き** として残ります。要約には上書きしたキーワードが表示されます。**上書きを消す** で環境の値に戻ります。レンダリング環境はこのブラウザに保存され、マクロ設定の書き出しにも含まれます。

## マテリアルとシェーダーのプリセット

同じタブの上側にある **マテリアルとシェーダー** のプリセットは、マテリアルとオブジェクトがオンにするキーワードを選びます。レンダリング環境には触れないので、どのプリセットもどの環境プリセットと組み合わせられます。

| プリセット | Pass | オンになるもの |
|---|---|---|
| なし | — | マテリアルのキーワードを一つもオンにしません |
| Lit | Lit ForwardLit | GPU インスタンシング、法線・メタリック・オクルージョン・エミッションマップ |
| ComplexLit | ComplexLit ForwardLit | Lit にクリアコート（`_CLEARCOAT`） |
| Terrain Lit | TerrainLit ForwardLit | ライトマップ、法線・マスクマップ、高さブレンド、ピクセル単位のテレイン法線 |
| Lit + Lightmaps | Lit ForwardLit | ライトマップを使うオブジェクトの Lit（`LIGHTMAP_ON`、指向性ライトマップ）。Shadowmask はシーンの前提の **Mixed ライトのライティングモード** で選びます |
| Lit + DOTS Instancing | Lit ForwardLit | GPU インスタンシングの代わりに DOTS インスタンシング（Entities Graphics） |
| Lit + Motion Vectors | Lit MotionVectors | GPU インスタンシング、LOD クロスフェード、事前計算された速度 |
| Lit + XR Single Pass | Lit ForwardLit | Lit に XR Single Pass Instanced（`STEREO_INSTANCING_ON`） |
| Unlit | Unlit Unlit | GPU インスタンシング |
| SimpleLit | SimpleLit ForwardLit | GPU インスタンシング、法線・スペキュラー・エミッションマップ |
| BakedLit | BakedLit BakedLit | GPU インスタンシング、法線マップ、ライトマップ（`LIGHTMAP_ON`、指向性ライトマップ） |
| Particles Unlit | ParticlesUnlit ForwardLit | 半透明サーフェス、ソフトパーティクル |
| Particles Lit | ParticlesLit ForwardLit | 半透明サーフェス、法線マップ、ソフトパーティクル |
| SpeedTree8 | SpeedTree8 ForwardLit | GPU インスタンシング、最高の風の品質、法線マップ、色相の変化 |

それ以外の構成は環境プリセットと設定で作ります。Deferred と Deferred+ は環境プリセット、デカールは **Renderer Features**、リフレクションプローブの回転は **Other**、Adaptive Probe Volumes は **Lighting**、クッキー付きライトはシーンの前提にあります。

プリセットを選んだあとでキーワードを変えると、プリセット名は **カスタム** になります。**マクロ接続** ボックス上部の **マクロ設定を書き出し** と **マクロ設定を読み込み** で、今のキーワードの組み合わせとレンダリング環境（プラットフォーム、設定、シーンの前提、上書き）をファイルに保存し、読み戻せます。環境を含まない古いファイルを読み込んだ場合は今の環境を残し、それと違うキーワードは上書きになります。

## 個別キーワード

[![個別マクロの一覧](/images/ide-help/keywords.webp)](/images/ide-help/keywords.webp)

**個別マクロ** タブでは、キーワードを一つずつオン・オフします。行を押すと切り替わり、カーソルを合わせると説明が出ます。上の検索欄は一覧をスクロールしても動きません。

- セクションの見出しを押すと折りたたみ・展開します。横の数字はセクションの項目数です。最初に開いているのは **現在のシェーダーコンテキスト** だけで、検索すると一致があるセクションが開きます。
- **現在のシェーダーコンテキスト** は `#pragma` の行（キーワードグループ）ごとにキーワードを並べます。キーワードが一つのグループ（`multi_compile _ _FOG`）はスイッチ、複数あるグループは一つを選ぶリストです（**オフ** や **なし** でグループ全体をオフにします）。グループにカーソルを合わせると宣言の場所が分かります。レンダリング環境がオンにしたキーワードの下には **有効にした設定**（シーンの前提、プラットフォームを含む）が表示されます。

| セクション | 内容 |
|---|---|
| 現在のシェーダーコンテキスト | このファイルを解析する Pass が `#pragma` で宣言するすべてのキーワード。下のセクションにもあるキーワードは、そのセクションを示します |
| URP Asset / Renderer | メインライトと追加ライト、シャドウとソフトシャドウ、ライトレイヤーとクッキー、レンダリングパス（クラスターライトループ、ネイティブレンダーパス、G バッファの法線）、レンダリングレイヤー、LOD クロスフェード、アルファ出力 |
| GI / プローブ | プローブボリューム、SH の評価、リフレクションプローブのブレンド・ボックス投影・アトラス、ライトマップのバイキュービックサンプリング、シャドウマスクと Subtractive の合成 |
| Renderer Feature | Renderer Feature がオンにするキーワード：スクリーンスペースのアンビエントオクルージョンと放射照度、スクリーンスペースシャドウ、DBuffer デカール、スクリーンスペース反射 |
| オブジェクト / エンジンの状態 | エンジンが描画ごとに決めるキーワード：オブジェクトのライトマップ、インスタンシング、フォグモード、XR ステレオ、パンクチュアルライトのシャドウ Pass、デバッグ表示 |
| マテリアル | マテリアルインスペクターが決めるキーワード（Lit、SimpleLit、ComplexLit、Terrain、Particles）。`_NORMALMAP` や `_EMISSION` など |
| Shader Graph | Shader Graph が生成するシェーダーに書き込む define：`SHADERGRAPH_PREVIEW`（グラフエディターのすべてのプレビュー）と `SHADERGRAPH_PREVIEW_MAIN`（メインプレビュー）。Custom Function のファイルをプレビューがコンパイルするとおりに読むときにオンにします。Unity の設定と同じく、宣言がなくても定義されます |
| Unity Player 設定 | キーワードではなく、Unity が Player 設定から決める define（カラースペース、ライトマップと法線マップのエンコード、シェーダーの精度、仮想テクスチャリング、Vulkan の pre-transform）。オンにすると宣言がなくても 1 として定義されます |
| ポストプロセス | ポストプロセス、最終 blit、HDR 出力、アップスケーリング、レンズフレアの Pass のキーワード |
| 2D / 自然物 / ユーティリティ | 2D ライトとスプライト、SpeedTree、Deferred ライティング、SSAO、スクリーンスペース反射、コピーと blit の Pass のキーワード |
| 保存済みカスタム | 一覧にない名前を自分で追加したもの（**マクロを追加**）。このブラウザに保存されます |

> 一つのグループ（`multi_compile _ A B C`）の中で同時にオンになるキーワードは一つだけです。現在のシェーダーコンテキストの一覧はこの規則を守ります。下のセクションで同じグループのキーワードを複数オンにすると、Unity が決してコンパイルしない組み合わせになります。

## 元に戻す

- アナライザーの **ブリッジをリセット**：今のファイルのホストと Pass を自動に戻します。
- 上書きしたキーワードだけを環境の値に戻す：**プリセット · レンダリング環境** タブの **レンダリング環境** の下にある **上書きを消す**。
- キーワード、プリセット、レンダリング環境を含めてすべてを最初に戻す：[表示設定](?doc=display-settings) の **すべて初期化**。
