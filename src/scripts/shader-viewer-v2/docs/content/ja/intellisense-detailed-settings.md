---
title: IntelliSense 詳細設定ガイド
summary: 高精度モード、.shader ブリッジ、Direct HLSL / Macro Link、キャッシュ挙動を詳しく説明します。
section: intellisense
order: 20
---

# IntelliSense 詳細設定ガイド

このガイドは、右上の **Detailed Settings** ボタンから開く IntelliSense 設定ポップオーバーを基準に説明します。  
スクリーンショットはすべて **英語 UI 基準** で統一してあり、クリックすると拡大表示できます。

[![詳細設定 General タブ](/images/ide-help/intellisense/intellisense-settings-general.webp)](/images/ide-help/intellisense/intellisense-settings-general.webp)

General タブでは **プリプロセス精度**, **ハイライト表示**, **キャッシュ / 設定管理** を扱います。

[![詳細設定 Analyzer タブ](/images/ide-help/intellisense/intellisense-settings-analyzer.webp)](/images/ide-help/intellisense/intellisense-settings-analyzer.webp)

Analyzer タブでは、現在の `.hlsl` を **どの `.shader` / pass 文脈で解釈するか** を決めます。

## Detailed Settings はいつ使うべきですか？

特によく使う場面は次のとおりです。

- hover / F12 / Shift+F12 の結果が期待と違うとき
- 現在の `.hlsl` が特定の `.shader` pass の中でしか意味を持たないとき
- `#if`, `#ifdef`, `defined(...)` が複雑に絡み、高ライトや移動結果が不安定なとき
- URP 側の外部注入マクロに近い branch truth を見たいとき

要するに、このポップオーバーは **今見ているファイルをどの文脈で解釈するか** を IDE に教える場所です。

## General タブ

[![General タブの前処理コントロール](/images/ide-help/intellisense/intellisense-general-preprocess.webp)](/images/ide-help/intellisense/intellisense-general-preprocess.webp)

このブロックでは、下で説明する enhanced-accuracy toggle、background precise warm-up、そして 2 種類の inactive-region dimming をまとめて確認できます。

### Enhanced Preprocess Trace Accuracy Mode

`Enhanced Preprocess Trace Accuracy Mode` を有効にすると、IDE は単純なローカル解析ではなく、include / macro / active branch を考慮した **高精度プリプロセススナップショット** を準備します。

有効時:

- hover / completion / signature help は fast 結果から precise 結果へアップグレードできます
- `F12` / `Shift+F12` は誤った branch や overload を避けるため strict precise 経路を要求することがあります
- inactive branch の dimming が実際の preprocess truth により近づきます

無効時:

- エディタはより軽く反応します
- include や macro が重いファイルでは精度が下がることがあります
- これは fallback ではなく、IDE が意図的に fast 経路を使っている状態です

### Background Precise Preparation

`Background Precise Preparation` は、ファイルを開いたあとや文脈が変わったあとに **先回りして precise warm-up を行うか** を制御します。

- On:
  - 読みながら裏で precise スナップショットを準備します
  - hover やナビゲーションが早く precise lane に乗りやすくなります
- Off:
  - 必要になった瞬間にだけ準備します
  - 不要なバックグラウンド解析を減らしたいときに便利です

### 非アクティブ領域の dimming

General タブには 2 種類の dimming があります。

- `Dim inactive preprocess and behavior`
  - inactive branch 内の識別子や振る舞い系トークンを semantic token 基準で弱く表示します
- `Dim inactive branch regions`
  - inactive branch 全体を Monaco の range decoration で弱く表示します

前者は「トークン中心」、後者は「領域中心」です。  
どちらも enhanced preprocess accuracy が有効なときに最も意味があります。

## Analyzer タブ

Analyzer タブは、現在のファイルを **どの host/pass 文脈で解釈するか** を決める場所です。

standalone `.hlsl` を単独で開くと、次の情報が不足しがちです。

- どの `.shader` がこのファイルを include しているか
- どの `HLSLPROGRAM` / `Pass` / `LightMode` 文脈に属しているか
- どの外部 macro / pragma 組み合わせが有効なのか

Analyzer タブは、その不足を **host bridge** で補います。

[![Analyzer タブの host / pass コントロール](/images/ide-help/intellisense/intellisense-analyzer-host-pass.webp)](/images/ide-help/intellisense/intellisense-analyzer-host-pass.webp)

Analyzer 上段ブロックは、現在のファイルをどの `Host .shader` と `Pass / Program` 文脈に固定するかを決める中心領域です。

## `Host .shader` は何を意味しますか？

`Host .shader` は、現在の `.hlsl` の解析文脈をどの ShaderLab ホストに紐づけるかを決める入力です。

たとえば `SpaceTransforms.hlsl` のようなファイルは単独でも読めますが、実際の branch truth や一部の宣言可視性は祖先 include 文脈に依存します。  
ここで `Lit.shader` を host に選ぶと、IDE はそこから現在ファイルまでの include chain をたどり、次の情報を導きます。

- 関連する reachable file 集合
- 祖先 include chain
- 祖先ファイルの prefix-visible な宣言 / macro
- 選択された pass/program 文脈で有効な bridge macro

つまり host 選択は単なる参照先ではなく、**現在の HLSL をどう解釈するかの基準点** です。

## なぜ `Pass / Program Scope` が必要ですか？

同じ `.shader` の中には複数の `HLSLPROGRAM` ブロックが入ることがあります。  
ある block では現在の `.hlsl` が使われていても、別の block では使われていない、または異なる pragma / macro 集合を持つことがあります。

そのため `Pass / Program Scope` は、**選択した host の中でどの embedded HLSL block を採用するか** を決めます。

挙動:

- `Auto infer`
  - include ancestry を見て一致する block を推定します
  - 候補が複数あっても、最短 include ancestry が等価なら共通文脈にまとめられます
- `Treat as include all`
  - 複数の block 文脈を union として扱います
  - auto が保守的すぎるときに広く確認したい場合に使います
- 特定 block の明示選択
  - auto が曖昧なときや、特定 pass に固定したいときに使います

strict `F12` / references は、曖昧な bridge を strict-ready と見なしません。  
auto 推定がまだ曖昧なら、誤移動よりブロックが優先されます。

## Direct HLSL Link

`Direct HLSL Link` は、host/pass 推定だけでは足りない場合に **追加の HLSL 系ファイルを手動で reachable 文脈に加える** 補助パネルです。

[![Analyzer タブの direct link 領域](/images/ide-help/intellisense/intellisense-analyzer-direct-links.webp)](/images/ide-help/intellisense/intellisense-analyzer-direct-links.webp)

Analyzer 下段ブロックには `Direct HLSL Link` と `Direct Macro Link` の preset-first 入口がまとめて配置されています。

便利なケース:

- host shader は正しいが、特定 helper include をより強く補いたい
- 現在ファイルが複数 host で共有されていて auto bridge だけでは弱い
- 数個の補助 HLSL を加えて hover/F12 の変化を試したい

重要な違い:

- Direct HLSL Link は **補助 reachable file** として働きます
- host bridge のような ancestor prefix visibility は作りません

つまり、実際の include 祖先を置き換えるものではなく、不足文脈を補う機能です。

## Direct Macro Link

Direct Macro Link は、現在の analyzer bridge 文脈で使う **外部注入 macro 集合** を管理します。

この領域は 2 つのサブタブに分かれています。

[![Direct Macro Link - Presets](/images/ide-help/intellisense/intellisense-macro-presets.webp)](/images/ide-help/intellisense/intellisense-macro-presets.webp)

Presets タブは、代表的な URP / エンジン macro bundle を素早く適用する場所です。

[![Direct Macro Link - Individual Macros](/images/ide-help/intellisense/intellisense-macro-individual.webp)](/images/ide-help/intellisense/intellisense-macro-individual.webp)

Individual Macros タブは、グループ別トグルと custom macro 編集を細かく扱います。

### Presets タブ

Preset は、代表的な外部 macro bundle を一括で適用します。

表示順:

- `None`
- `Custom`
- `Lit`
- `ComplexLit`, `Terrain Lit`, `Lit + Lightmaps` などの拡張 preset

初期選択は `Lit` です。  
つまり一般的な URP Lit 系の `.hlsl` を開いたときは、host bridge と一緒に Lit 基準の外部 macro 文脈が既定値になります。

意味:

- `None`
  - 外部 macro 補正なしで最小文脈を使います
- `Custom`
  - ユーザーが個別 macro を調整した状態です
- `Lit` など
  - URP renderer や shader keyword 系から外部注入されやすい代表 bundle を適用します

### Individual Macros タブ

Individual Macros タブは、既存のグループ構造を保っています。

[![Direct Macro Link - Individual Macros expanded](/images/ide-help/intellisense/intellisense-macro-individual-expanded.webp)](/images/ide-help/intellisense/intellisense-macro-individual-expanded.webp)

この拡大ビューでは、グループ別の外部 macro toggle と下部の saved custom 入力欄を一画面で確認できます。

- `Current Context`
- `URP Lighting`
- `GI Probe`
- `Material Surface`
- `Engine Platform`
- `Saved Custom`

ここでは次の操作ができます。

- 内蔵 macro をグループ単位で ON/OFF
- custom macro を直接追加
- 保存済み custom macro を削除

Direct Macro Link が扱うのは、現在ファイル内の `#define` ではありません。  
IDE に **エンジン / Renderer / shader keyword システムから外部注入されるトークン** だと理解させるための仕組みです。

例:

- `INSTANCING_ON`
- `_MAIN_LIGHT_SHADOWS`
- `_ADDITIONAL_LIGHTS`
- `_REFLECTION_PROBE_ATLAS`

これらは実行時の shader variant で外部から有効化されうるため、IDE が理解していると branch truth がより現実的になります。

## `Lit` preset は何を意味しますか？

既定の `Lit` preset は、**典型的な URP Lit 外部文脈** を表す基準です。

反映しようとしているもの:

- ライティング / シャドウ系 keyword
- reflection probe / GI / lightmap 系 keyword
- instancing / stereo / platform 系 keyword
- Lit material でよく使われる surface feature keyword

つまり `Lit` は「このファイル内で `#define` されているもの」ではなく、**外部から入ってくる代表的な URP Lit 文脈** を意味します。

## なぜキャッシュ操作が必要ですか？

Detailed Settings 下部のキャッシュ操作は、再取得や再計算のコストを下げつつ IDE の反応を保つためにあります。

[![General タブの cache コントロール](/images/ide-help/intellisense/intellisense-general-cache.webp)](/images/ide-help/intellisense/intellisense-general-cache.webp)

General タブ下段は、cache clear と context reset のようなメンテナンス系アクション専用の領域です。

### Symbol cache

Symbol cache は、プロジェクト全体の symbol / index chunk をブラウザに保存し、毎回最初から取り直さなくするためのものです。

必要な理由:

- Index / Graph / 複数ファイル hover / F12 / references を早く復帰させるため
- hydration retry 時に、既に取った chunk を再利用するため

削除すると:

- 保存済み symbol chunk と hydration checkpoint が消えます
- IDE は project symbol hydration をやり直します
- しばらく Index / Graph や複数ファイル IntelliSense が loading に戻ることがあります

### Highlight cache

Highlight cache は、persisted precise preprocess snapshot と関連 branch-analysis cache を消します。

必要な理由:

- include / macro / bridge 文脈が大きく変わり、完全な再計算が必要なとき
- highlight 結果が古い、または不自然に見えるとき

削除すると:

- precise preprocess cache が消えます
- active file と関連文脈が再計算されます
- precise analysis の loading popup が再び見えることがあります

### Reset Settings

Reset Settings は次を既定値に戻します。

- General タブのトグル
- 現在ファイルの analyzer bridge 設定
- Direct HLSL Link
- Direct Macro Link の preset / 個別 macro 選択

つまり、現在ファイルの文脈を一番早く初期状態へ戻す方法です。

## 推奨される確認順

問題があるときは、通常この順番が最も効率的です。

1. **Host `.shader`** を正しく合わせる
2. まず pass/program を `Auto infer` のまま確認する
3. auto が弱い / 広すぎるなら `Treat as include all` や特定 block 選択を試す
4. まだ文脈が足りなければ `Direct HLSL Link` で補助 include を追加する
5. branch truth がまだ弱ければ `Direct Macro Link` で `Lit` preset や個別 macro を調整する
6. 状態がおかしいままなら `Clear Cache` や `Reset Settings` を使う

## 何を先に疑うべきですか？

### hover は弱いのに F12 は動く

- まず best-effort precise と strict precise の差を疑ってください
- host bridge / Direct HLSL Link / Direct Macro Link が hover 側にも正しく載っているか確認してください
- highlight cache の削除は有効な再試行手段になりやすいです

### F12 / references が完全にブロックされる

- strict root-complete がまだ終わっていない可能性があります
- bridge program resolution が曖昧なままかもしれません
- この場合は、誤った位置に飛ぶよりブロックが優先されます

### 特定 macro branch がずっとおかしい

次の順に確認するのがよいです。

- 選んだ host `.shader` は正しいか
- Direct Macro Link の preset は適切か
- custom 外部 keyword を追加する必要があるか

## まとめ

- **General タブ**: プリプロセス精度 / 表示 / キャッシュ管理
- **Analyzer タブ**: 現在の `.hlsl` をどの `.shader` / pass 文脈で解釈するかを決める
- **Host `.shader`**: 解析文脈の基準点
- **Direct HLSL Link**: 不足する include 文脈を補う
- **Direct Macro Link**: 外部注入 macro / keyword 文脈を補う
- **Delete Symbol Cache**: project symbol hydration をやり直す
- **Clear Cache**: precise preprocess / highlight を再計算する
- **Reset Settings**: 現在ファイルの文脈を既定値へ戻す
