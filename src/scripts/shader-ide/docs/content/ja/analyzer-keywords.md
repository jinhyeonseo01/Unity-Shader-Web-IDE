---
title: アナライザーとキーワード
summary: ホストシェーダーと Pass、レンダリング環境、プリセットと個別キーワード、薄く表示されるコード
section: analysis
order: 10
updated: 2026-12-02
aliases: [intellisense-analyzer-host-pass, intellisense-direct-links-and-macros, intellisense-detailed-settings]
---

Unity のシェーダーは、キーワードの組み合わせごとに別々にコンパイルされます。`#pragma multi_compile _ _MAIN_LIGHT_SHADOWS_CASCADE` のように宣言されたキーワードがオンかどうかで、どの `#if` ブロックが入り、どれが外れるかが決まります。IDE は選んだキーワードで `#if` を評価し、**コンパイルされないブロックを薄く表示** します。定義へ移動やホバーも、オンになっている分岐に従います。

[![今のキーワードではコンパイルされない #if ブロックが薄く表示される](/images/ide-help/inactive-code.webp)](/images/ide-help/inactive-code.webp)

そのキーワードを選ぶ場所が **アナライザー** です。

## アナライザーを開く

- 左レールの **アナライザー** ボタン（虫めがね）。サイドパネルに開き、もう一度押すと閉じます。狭い画面ではボタンがエディターツールバーの左端にあり、アナライザーはエディターの上にドロワーとして開きます。
- エディターツールバーの **詳細設定** → **アナライザー** タブ。ダイアログが開いている間、サイドパネルには設定ダイアログで開いていることが表示され、ダイアログを閉じると戻ります。

[![アナライザーパネル](/images/ide-help/analyzer.webp)](/images/ide-help/analyzer.webp)

## ホスト .shader と Pass

`.hlsl` ヘッダーは自分だけではキーワードを知りません。キーワードを宣言するのは、それを include するシェーダーの Pass です。

- **Host .shader**：このヘッダーを使うシェーダーです。ファイルを開いたときに選ばれます。たとえば `LitForwardPass.hlsl` には `Lit.shader` が選ばれます。
- **Pass / Program Scope**：既定は **Auto infer** で、このファイルを include する Pass を見つけます（`Auto inferred: HLSLPROGRAM 113-190`）。一覧から別のブロックを選ぶと、その Pass でこのファイルを解析します。
- 下の青いボックスは、このファイルが今どの文脈で解析されているかをまとめたものです。
- `.shader` ファイルは自分の Pass を持っているので、ホストは要りません。

## レンダリング環境

**直接マクロ接続** ボックスの **レンダリング環境** タブでは、Unity の URP Asset インスペクターと同じ考え方で設定を選びます。IDE はその設定でオンになる URP キーワードとプラットフォームの define で解析します。

- **プラットフォーム**：ビルド先のグラフィックス API（D3D11、Vulkan Android、Metal iOS……）。プラットフォームごとに Unity が加える define（`SHADER_API_*`、`UNITY_NO_DXT5nm` など）が変わります。直接測定できなかったプラットフォームには **推定** と表示されます。
- **品質プリセット**：URP テンプレートの **PC**（PC_RPAsset）と **Mobile**（Mobile_RPAsset）。下の値を一つでも変えると **カスタム** になります。
- **Rendering / Lighting / Shadows / Renderer Features / Other**：URP Asset とレンダラーの設定です。レンダリングパス（Forward、Forward+、Deferred、Deferred+）、追加ライト、シャドウカスケード、SSAO、デカールなど。
- **Player · Graphics**：カラースペースや法線マップのエンコードなど、キーワードではないエンジン設定。
- **シーンの前提**：設定だけでは決まらないもの。メインライトが影を落とすか、ライトにクッキーがあるか、Mixed ライトのライティングモード、フォグなど。

下の要約には、この環境が Forward Pass でオンにするキーワードが並びます。キーワードにカーソルを合わせると、どの設定がオンにしたかが分かります。GBuffer や DepthNormals などのほかの Pass は、それに合ったキーワードで解析されます（たとえば Deferred は `_RENDER_PASS_ENABLED` を GBuffer Pass でだけオンにします）。

環境が決めるキーワードを **個別マクロ** タブでオン・オフすると、**上書き** として残ります。要約には上書きしたキーワードが表示されます。**上書きを消す** で環境の値に戻ります。レンダリング環境はこのブラウザに保存され、JSON の書き出しにも含まれます。

## プリセット

**プリセット** タブでは、典型的な構成を一度に選べます。プリセットはマテリアルのキーワードとレンダリング環境をまとめて設定します。選ぶと環境の設定とシーンの前提が変わり、上書きは消えます。プラットフォームと Player · Graphics の設定はそのままです。

| プリセット | Pass | オンになるもの |
|---|---|---|
| None | — | キーワードを一つもオンにしない |
| Lit | Lit ForwardLit | PC テンプレート（Forward+、4 カスケードのソフトシャドウ、追加ライトの影、SSAO、リフレクションプローブ）に、GPU インスタンシング、法線・メタリック・オクルージョン・エミッションマップ |
| ComplexLit | ComplexLit ForwardLit | Lit にクリアコート（`_CLEARCOAT`） |
| Terrain Lit | TerrainLit ForwardLit | ライトマップ、法線・マスクマップ、ハイトブレンド、ピクセル単位の地形法線 |
| Lit + Lightmaps | Lit ForwardLit | Lit に Shadowmask モードのベイクドライティング |
| Lit + Forward+ | Lit ForwardLit | クッキー付きライトがあるシーンの Lit |
| Lit + Deferred | Lit GBuffer | Deferred レンダリングパス（デカールなし） |
| Lit + Deferred+ | Lit GBuffer | Deferred+ レンダリングパス（クラスターライトループ付きの GBuffer） |
| Lit + Deferred Decals | Lit GBuffer | Deferred、正確な G-buffer 法線、DBuffer デカール（MRT3）、デカールレイヤー |
| Lit + Reflection Probes | Lit ForwardLit | Lit にリフレクションプローブの回転 |
| Lit + DOTS Instancing | Lit ForwardLit | GPU インスタンシングの代わりに DOTS インスタンシング（Entities Graphics） |
| Lit + Motion Vectors | Lit MotionVectors | GPU インスタンシング、LOD クロスフェード、事前計算された速度 |
| Lit + Probe L1 / L2 | Lit ForwardLit | Adaptive Probe Volumes の L1 または L2 |
| Lit (Mobile) | Lit ForwardLit | Mobile テンプレート（Forward、1 カスケード、ソフトシャドウ・追加ライトの影なし）。モバイルのプラットフォームは自分で選びます |
| Lit + XR Single Pass | Lit ForwardLit | Lit に XR Single Pass Instanced（`STEREO_INSTANCING_ON`） |

プリセットを選んだあとでキーワードや環境を変えると、プリセット名は **カスタム** になります。**JSON を書き出し** と **JSON を読み込み** で、今のキーワードの組み合わせとレンダリング環境（プラットフォーム、設定、シーンの前提、上書き）をファイルに保存し、読み戻せます。環境を含まない古いファイルを読み込んだ場合は今の環境を残し、それと違うキーワードは上書きになります。

## 個別キーワード

[![個別マクロの一覧](/images/ide-help/keywords.webp)](/images/ide-help/keywords.webp)

**個別マクロ** タブでは、キーワードを一つずつオン・オフします。行を押すと切り替わり、カーソルを合わせると説明が出ます。上の検索欄は一覧をスクロールしても動きません。

- セクションの見出しを押すと折りたたみ・展開します。横の数字はセクションの項目数です。最初に開いているのは **Current Shader Context** だけで、検索すると一致があるセクションが開きます。
- **Current Shader Context** は `#pragma` の行（キーワードグループ）ごとにキーワードを並べます。キーワードが一つのグループ（`multi_compile _ _FOG`）はスイッチ、複数あるグループは一つを選ぶリストです（**オフ** や **なし** でグループ全体をオフにします）。グループにカーソルを合わせると宣言の場所が分かります。レンダリング環境がオンにしたキーワードの下には **Enabled by**（オンにした設定、シーンの前提、プラットフォーム）が表示されます。

| セクション | 内容 |
|---|---|
| Current Shader Context | このファイルを解析する Pass が `#pragma` で宣言するすべてのキーワード。下のセクションにもあるキーワードは、そのセクションを示します |
| URP Lighting | メインライトと追加ライト、シャドウ、Forward と Deferred、デカール、クラスターライトループ |
| GI / Probe / Screen | ライトマップ、プローブボリューム、リフレクションプローブ、スクリーンスペースライティング |
| Material / Surface | `_NORMALMAP` や `_EMISSION` など、Lit・ComplexLit・Terrain マテリアルの機能 |
| Engine / Platform | エンジンとパイプラインがオンにするキーワード：インスタンシング、XR、フォグ、LOD、デバッグ表示 |
| Unity settings and device | キーワードではない Unity の設定とデバイスの define（カラースペース、法線マップのエンコード、シェーダーの精度……）。オンにすると宣言がなくても 1 として定義されます |
| Post-processing | ポストプロセス、最終 blit、HDR 出力、アップスケーリングの Pass のキーワード |
| 2D / Nature / Utility | 2D ライト、SpeedTree、Deferred ライティング、コピーと blit の Pass のキーワード |
| Saved Custom | 一覧にない名前を自分で追加したもの（**Add Macro**）。このブラウザに保存されます |

> 一つのグループ（`multi_compile _ A B C`）の中で同時にオンになるキーワードは一つだけです。Current Shader Context の一覧はこの規則を守ります。下のセクションで同じグループのキーワードを複数オンにすると、Unity が決してコンパイルしない組み合わせになります。

## 元に戻す

- アナライザーの **Reset Bridge**：今のファイルのホストと Pass を自動に戻します。
- 上書きしたキーワードだけを環境の値に戻す：**レンダリング環境** タブの **上書きを消す**。
- キーワード、プリセット、レンダリング環境を含めてすべてを最初に戻す：[表示設定](?doc=display-settings) の **設定を初期化**。
