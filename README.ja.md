# D1A プレイグラウンド — 14のユースケース

[English](README.md)

小さな判断モデルが1つの文書を読み、それについての型付きの質問にいくつか答え、すべての選択肢に確率を返します。このプレイグラウンドでは、その仕組みで14の実際の仕事をライブで動かします。プロンプトに要るモデル段階の選択、プロンプトインジェクションの検出、エージェントのツール呼び出しの制御、受信トレイの仕分け、検索結果のリランキング、LLM の回答の採点、表のラベル付け、ロボットのリアルタイム制御、実行するか人に回すかの判断、そして写真・音声メモ・短い動画からの、配達荷物の破損チェックとドライバーの連絡の振り分け、プルリクエストのラベル付け、そして 1 つのタスクをエージェントの流れに通すことです。どの例も編集でき、どの答えにも確率の分布全体が表示されます。プレイグラウンド自身のテキストの例では、提供中のビルドの答えが 236 件中 213 件で専門家のブラインドラベルと一致しました（90.3%）。11 のデモのうち 9 つが 80% 以上で、下回ったのは PR ラベル付け 7/12 と返金ゲート 2/4 です。既知の誤りはデモの中で「D1A の誤り」と示しています。注（事後、D1A の答えを見たあとのもので、ブラインドではありません）: ラベル 10 件を取り下げると 213/226 になります。PR ラベル付け（7/10）はなお基準を下回り、返金ゲートは人による確認のレーンで基準を満たします。

D1A は Jared Palmer による [Kev](https://github.com/jaredpalmer/kev)（Apache-2.0）をベースにしています。D1A は Jared Palmer および Kev プロジェクトとは提携しておらず、推奨も受けていません。プレイグラウンドでは Gemma 4 E2B をベースにした D1A-E2B（[JohnP1/d1a-e2b](https://huggingface.co/JohnP1/d1a-e2b)、Apple Silicon ではその 8 ビット MLX 版）の最新リリースを使います。`MODEL_RUN` で別のモデルやタグを選べます。各モデルのバージョンとスコアは D1A の[モデル一覧](https://github.com/jonpol01/d1a/blob/main/docs/MODELS.md)にあります。

## 14のデモ

実際に動かしている様子の短い録画です（ダークテーマ、画面は日本語）。どれも、例を選び、ボタンを押し、確率つきの答えが出るまでを映しています。録画は1回の実行のもので、手元では少し違う値になります。

**1. モデルの振り分け**: 各プロンプトにどのモデルが答えるべきかを示します。D1A は処理できる一番安いモデルを選び、このデモはその選択を表示するだけで、プロンプトをどこにも送りません。

![モデルの振り分けのデモ: 難しい Postgres の障害調査のプロンプトに D1A が large モデルを選び、small・medium・large の確率と1,000リクエストあたりのコストが表示される](docs/gifs/ja/routing.gif)

**2. ガードレール**: プロンプトインジェクションや暴言を、LLM に届く前に見分けます。公開されているインジェクションの約 60% を検出するセカンドオピニオンで、セキュリティ境界ではありません。

![ガードレールのデモ: プロンプトインジェクションのメッセージが prompt_injection と分類されてブロックされ、各カテゴリの確率が表示される](docs/gifs/ja/guardrails.gif)

**3. ツール呼び出しの制御**: エージェントの操作を、実行する・人に確認する・実行しない、に分けます。

![ツール呼び出しの制御のデモ: rm -rf ~/ の呼び出しが deny と判定され、赤信号と allow・ask・deny の確率が表示される](docs/gifs/ja/tools.gif)

**4. 受信トレイの仕分け**: たまったメールから、今日対応すべきものを選び出します。

![受信トレイの仕分けのデモ: 8通のメールが「今すぐ返信」「あとで」「アーカイブ」のトレイに仕分けられ、各カードに確率が表示される](docs/gifs/ja/inbox.gif)

**5. リランキング**: 検索結果を、質問に答えているかどうかで並べ直します。

![リランキングのデモ: 6つの文章がクエリに答えているかで採点されて並べ替えられ、答えになっている文章が先頭に上がる](docs/gifs/ja/rerank.gif)

**6. LLM の評価**: LLM の回答を、当て推量ではなくスコアと分布で採点します。

![LLM の評価のデモ: アポロ11号についての誤った回答が1〜5で採点され、積み上げバーで確率の分布が表示される](docs/gifs/ja/evals.gif)

**7. 一括ラベル付け**: 表全体にラベルを付け、人が確認すべき行を示します。

![一括ラベル付けのデモ: 30件の商品レビューが数秒で positive・neutral・negative に分類され、各行の p(label) と確認すべき行が表示される](docs/gifs/ja/labeling.gif)

**8. リアルタイム制御**: 1ティックに1回の高速な判断でロボットを動かします。

![リアルタイム制御のデモ: 小さなロボットがコース上の星を追いかけ、1ティックごとにモデルが判断し、レイテンシと毎秒の判断回数が表示される](docs/gifs/ja/control.gif)

**9. 確信度ゲート**: 確かなら実行、迷うなら確認、それ以外は人に回します。

![確信度ゲートのデモ: あいまいなサポート案件は最上位の確率が低く、「人に回す」レーンに入る](docs/gifs/ja/gate.gif)

**10. 写真チェック**: 配達写真から、荷物の破損と置き場所を確認します。

![写真チェックのデモ: 歩道で濡れて破れた箱が、破損あり（p 0.89）、置き場所は歩道（p 0.78）と判定される](docs/gifs/ja/photo.gif)

**11. 音声トリアージ**: ドライバーの音声メモから、用件と緊急かどうかを聞き取ります。

![音声トリアージのデモ: 高速道路でタイヤがパンクしたという日本語の音声メモが、緊急・車両のトラブルと判定される](docs/gifs/ja/voice.gif)

**12. PR ラベル付け**: すべてのプルリクエストに、変更の種類・影響範囲・深刻度のラベルを付けます。

![PR ラベル付けのデモ: Dependabot のセキュリティ修正が type/security・P0 と判定され、深刻度が僅差なので人の確認に回される](docs/gifs/ja/prlabel.gif)

**13. 動画チェック**: 短い配達動画から、荷物の破損と置き場所を確認します。モデルは動画全体から均等に選んだ 16 フレームを、それぞれのタイムスタンプ付きで Gemma 4 自身の画像エンコーダーで読みます。音声は使いません。答えるのは場面全体について（写真と同じくゼロショット）で、出来事の順番に関する質問（「最後はどこにあるか」など）にはまだ安定して答えられません。Mac では 1 本あたり 10〜20 秒かかります。

**14. エージェントの 1 日**: 1 つのタスクをエージェントの流れに通し、各段階で D1A に 1 回ずつ聞きます。受付がどの作業者が担当するか、どの大きさのモデルが要るか、先にユーザーに確認するかを決め、作業者が実行したいツール呼び出しを 1 つずつ `allow`・`ask`・`deny` に分け、判定役が作業者の報告をカードと照らして読み、振り分けが続きのプロンプトの段階を決めます。質問、その文言、`routing` の use case は D1A 自身のエージェント用プリセット（`d1a.agents.presets`。MCP ツールや Claude Code のゲートフックと同じ）で、表示する動作はその安全側の既定値です。自信のない答えは確認する、上の段階に回す、カードを開いたままにする方に倒れ、その逆にはなりません。シナリオは 3 つ（修正、直しきれていない修正、あいまいな依頼）で、どの欄も編集できます。

## クイックスタート

[git](https://git-scm.com/downloads)、[Node.js](https://nodejs.org) 20.9 以上、[uv](https://docs.astral.sh/uv/) が必要です。Python は不要です（なければ uv が Python 3.13 を取得します）。スクリプトがすべて確認し、足りないものを教えてくれます。

**macOS、Linux、WSL**

```bash
git clone https://github.com/jonpol01/d1a-playground.git && cd d1a-playground
./demo.sh
```

**Windows（PowerShell）**

```powershell
git clone https://github.com/jonpol01/d1a-playground.git; cd d1a-playground
powershell -ExecutionPolicy Bypass -File .\demo.ps1
```

スクリプトは D1A のモデルサーバーを `.demo/venv` にインストールし（[jonpol01/d1a](https://github.com/jonpol01/d1a) のコミットに固定し、パッケージはテスト済みの版 [scripts/d1a-constraints.txt](scripts/d1a-constraints.txt) に固定）、ポート 8009 で起動し、Web アプリをポート 3001（使用中なら 3011、3021〜3030）で起動してブラウザを開きます。Apple Silicon では 8 ビットの MLX 版（`JohnP1/d1a-e2b-mlx-q8`、ダウンロード約 4 GB、メモリ 3 GB）を、それ以外では PyTorch のチェックポイント `JohnP1/d1a-e2b`（Gemma 4 E2B 約 10 GB をダウンロード）を使います。初回は Python パッケージ約 1 GB もダウンロードし、2回目以降は数秒で起動します。`--media` を付けると、写真チェックと音声トリアージ用の写真・音声サーバーも起動します（最初の写真または音声のリクエストでモデル約 10 GB を読み込みます）。`MODEL_RUN` で別のチェックポイントを選べます（例: `MODEL_RUN=JohnP1/d1a-e4b-mlx-q8@v0.2-hybrid`）。ログは `.demo/` に出ます。Ctrl+C ですべて止まります。ターミナルを閉じてしまった場合は `./demo.sh stop`（または `.\demo.ps1 stop`）で止められます。

### 写真チェックと音声トリアージ

この2つのデモは、写真や音声に対して同じ形の質問をします。Web アプリは `/media/*` を `MEDIA_API` に転送します。プレイグラウンドは `./demo.sh --media` で起動してください。

- **Apple Silicon では**、モデルサーバー自身が同じモデルで答えます。Gemma 4 自身の画像・音声エンコーダー（約 1 GB、最初の写真・音声リクエストで取得）が写真や音声をトークンに変え、それを D1A のモデルが読みます。MLX 版の `JohnP1/d1a-e2b-mlx-q8` と `JohnP1/d1a-e4b-mlx-q8@v0.3` にはエンコーダーが入っています。
- **それ以外（PyTorch）では**、[jonpol01/d1a](https://github.com/jonpol01/d1a) の2つ目のサーバー `d1a.serving.media` がポート 8010 で動き、最初のリクエストでエンコーダー付きの Gemma 4（bf16、約 10 GB）を読み込みます。

チェックポイントはテキストだけで学習しているため、これらの答えはゼロショットです。サンプル写真6枚では、D1A-E2B は破損の判定が6枚中4枚、置き場所が6枚中5枚で正しく（郵便受けを宅配ロッカーと答えます）、D1A-E4B v0.3 はそれぞれ6枚中5枚と6枚中6枚です。サンプルの音声メモ4つはどちらもすべて正しく聞き取りました。音声のサンプルは Qwen3-TTS で作りました。自分で録音するにはマイクの許可が必要で、ブラウザが許可するのは `localhost` か https の場合だけです。

### モデルの中身

`/architecture` ページと同じ図です（[jonpol01/d1a](https://github.com/jonpol01/d1a#how-it-works) の `docs/arch/make_svgs.py` で生成）。

**入力。** 文書を最初に1回だけ置き、続けて質問ごとに1つの枝を置きます。`<q>` と指示文、選択肢ごとの `<opt> … </opt>`、最後に `<decide>` です。位置 ID は質問ごとにリセットされるので、各質問は単独で読んだときと同じものを見ます。

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/arch/layout-dark.svg">
  <img src="docs/arch/layout-light.svg" alt="トークンの並べ方: 文書は1回、質問ごとに <q>、選択肢、<decide>" width="100%">
</picture>

**モデル。** Gemma 4 のバックボーンに LoRA アダプターを載せ、小さなポインターヘッドが各選択肢の `</opt>` を質問の `<decide>` と照らし合わせて点数を付けます。検証用データで求めた温度で確率を較正します。

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/arch/model-dark.svg">
  <img src="docs/arch/model-light.svg" alt="LoRA 付きの Gemma 4 バックボーン、ポインターヘッド、選択肢の softmax" width="100%">
</picture>

**同じ答えを出す2つの実行方法。** Packed はリクエスト全体をブロック因果マスクの下で1本の系列として計算し、Rows は文書を1回だけプレフィックスキャッシュに読み込んでから、質問ごとに短い行を計算します。

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/arch/forms-dark.svg">
  <img src="docs/arch/forms-light.svg" alt="ブロック因果マスクの packed 形式と、キャッシュした文書の上の rows 形式" width="100%">
</picture>

**どこで動くか。** すべてのデモが `d1a.serving.serve` を呼びます。写真チェックと音声トリアージでは、Gemma 4 自身の画像・音声エンコーダーが写真や音声メモをトークンに変え、同じモデルがそれを読みます。キャプション生成や音声認識の段階はありません。

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/arch/serving-dark.svg">
  <img src="docs/arch/serving-light.svg" alt="クライアントは d1a.serving.serve を呼び、写真と音声メモは画像・音声エンコーダーを通って同じモデルに入る" width="100%">
</picture>

## 画面

UI は既定で日本語で、ヘッダーの JA / EN で切り替えられます。選択はブラウザに保存され、URL の `?lang=en` または `?lang=ja` が優先されます。日本語モードでは例文も日本語です。デモは英語のデータだけで学習したモデルで作られたため、当時日本語の文言では答えが弱い、または不安定だったデモでは、読む文章は日本語のまま、質問文と選択肢の説明を英語で送っています（どのデモがそうかは各ファイルに書いてあります）。ヘッダーの下のハードウェアモニターには、バックエンド、リクエストごとのレイテンシとその推移、スループット、モデルサーバーのマシンの GPU 使用率・メモリ・負荷が表示されます（`GET /api/hw` が `ioreg`、`footprint`、`memory_pressure`、`nvidia-smi` など権限不要のコマンドで取得します。Linux では、Web アプリの環境変数 `HW_STATS_URL=<アドレス>` を設定すると、GPU の値をホストの統計サービスから読むため、コンテナに GPU を渡す必要がありません）。`/architecture` ではモデルの仕組みを説明しています。

## Mac で常時稼働させる

`mini.sh` はプレイグラウンドを常時稼働のサービスとして動かします。モデルサーバーと Web アプリの本番ビルドを2つのユーザー LaunchAgent（`io.github.jonpol01.d1a-model` と `io.github.jonpol01.d1a-web`）として登録し、ログイン時に起動し、クラッシュしても再起動します。Apple Silicon ではモデルサーバーが MLX で [JohnP1/d1a-e2b-mlx-q8](https://huggingface.co/JohnP1/d1a-e2b-mlx-q8) を動かし（メモリ約 4 GB）、それ以外では PyTorch のチェックポイント JohnP1/d1a-e2b を動かします。より大きく正確な E4B（約 6.5 GB）を使うには、`.demo/mini.env` に `MODEL_RUN=JohnP1/d1a-e4b-mlx-q8` を設定して `./mini.sh reinstall` を実行します。[Homebrew](https://brew.sh) の `node`（Next.js 16 が必要とする 20.9 以降。古い版なら、インストールや停止の前に止まります）と `uv` が必要です。

```bash
git clone https://github.com/jonpol01/d1a-playground.git ~/d1a-playground && cd ~/d1a-playground
./mini.sh install    # モデルサーバーを .demo/d1a-venvs に入れ、npm ci とビルドをして、LaunchAgent を書いて読み込む
./mini.sh status     # 読み込まれているか、両方のポートが応答するか
./mini.sh stop       # 両方を止める。./mini.sh start で再開
./mini.sh update     # git pull、再インストール、再ビルド、再起動
```

`reinstall`（および pull の後にそれを実行する `update`）は、古い版が動いたままモデルサーバーをインストールして LaunchAgent を書き、両方が成功してから LaunchAgent を止めます。そのため、ダウンロードやインストールに失敗しても、動いている版はそのまま残ります。D1A のピンごとに `.demo/d1a-venvs` に別の venv を作るので（`current` が LaunchAgent が使うもの、`previous` がその前のもの）、インストールが動いているサーバーの venv に書き込むことはありません。停止の後で何かが失敗した場合（Web のビルド、起動、答えないデモがあるスモークテスト）は、前の venv と、以前の LaunchAgent（`MODEL_RUN` など `mini.env` の設定も以前のまま）に戻し、モデルサーバーが判定に答えることを確かめてから、0 以外で終了します。答えがベースラインと違うだけの場合（スモークテストの終了コード 3）は戻しません。全デモが答えたので新しい版のまま動かし、記録のしかたを表示します。成功した実行は `current` と `previous` を残し、それより古い venv を消します。LaunchAgent がすでに動いている Mac での `install` は `reinstall` と同じです。

`install`・`reinstall`・`update` の後と `./mini.sh smoke` では、デモのスモークテスト（`scripts/demo_smoke.mjs`）が全デモの例を Web アプリ経由で送り、答えなくなったデモや `scripts/demo-baseline.json` と違う答えを返すデモがあれば止まります。ベースラインは実際に提供するマシンで記録してください。MLX は 8 ビットの行列積の丸めがチップごとに異なり、確率が 0.05 動いて境界近くの答えが入れ替わることがあるためです。そのマシンで `node scripts/demo_smoke.mjs <url> --baseline=.demo/demo-baseline.json --record` を実行すると、その Mac 自身のベースラインが書かれ、スモークテストはコミットされたファイルの代わりにそれを使います。そのためチェックアウトは変更なしのままで、`update` の `git pull` が止まりません。全デモが答えたのに一部の答えがベースラインと違う場合は終了コード 3 で失敗し、このコマンドを表示します。答えないデモがある場合は終了コード 1 で失敗します。mini.sh は提供中のアウトカム・キャリブレーター（`OUTCOME_CALIBRATOR`）も渡します。自己学習のティックが新しいキャリブレーションを昇格させた後、そのキャリブレーターが扱う質問の答えが変わった場合は「キャリブレーターによる変化」として報告し、失敗にはしません（どの質問をキャリブレーションしたかはサーバーが `x-d1a-audit` で答えます）。デモと同じく、スモークテストのリクエストはヘッダー `x-d1a-decision-log: off` を送ります。これに従う D1A サーバーはそのリクエストを記録せずに答えるので、判定ログの保留中の判定はラベラーのものだけになります（古いサーバーはヘッダーを無視して記録します）。

ログは `~/Library/Logs/d1a-model.log` と `~/Library/Logs/d1a-web.log` です。設定は `install` と `update` が読み、`.demo/mini.env` に保存します。`MODEL_PORT`（8009）、`PORT`（3031）、`HOST`（127.0.0.1。LAN に直接公開するなら 0.0.0.0）、`D1A_BASE_PATH`（空）、`SHOGI_URL`（空。別の静的サーバーが配信する将棋のページ。例: `http://127.0.0.1:8036`。`/shogi` の下に出てヘッダーにリンクが付き、このアプリの `/model` プロキシ経由で D1A に問い合わせます。ビルドに組み込まれるので、変えたら `./mini.sh update` を実行します）、`AGENT_LAB_URL`（空。別のサーバーが配信するエージェント・ラボ。例: `http://127.0.0.1:8037`。`/agent-lab` の下に出てヘッダーに倉庫ページへのリンクが付き、デモ 14 が「エージェントの 1 日」の代わりにエージェント・ラボになります。ページとそのページが使う API はそのサーバーへ転送されるので、先に [SECURITY.md](SECURITY.md) を読んでください。`SHOGI_URL` と同じくビルドに組み込まれます）、MPS のメモリ上限 `PYTORCH_MPS_HIGH_WATERMARK_RATIO` / `PYTORCH_MPS_LOW_WATERMARK_RATIO`（0.7 / 0.6。他の用途にも使う 32 GB の Mac 向けの値です。スワップさせずに早めに失敗させたいときは下げてください）、モデルサーバーの長い state のキャッシュ `MODEL_PREFIX_CACHE` / `MODEL_PREFIX_MAX_TOKENS`（4 / 65536）。旧名の `KEV_PORT`、`KEV_API`、`KEV_PREFIX_CACHE`、`KEV_PREFIX_MAX_TOKENS` と旧パス `/kev/*` も引き続き使えます（`install` と `update` が `.demo/mini.env` の名前を書き換えます）。モデルサーバーは常に 127.0.0.1 だけで待ち受けます。LaunchAgent はユーザーがログインしている間だけ動くので、再起動後に自動で戻したい場合は自動ログインを有効にしてください。uv のキャッシュは、`UV_CACHE_DIR` で別の場所を指定しない限り `.demo/uv-cache` に置きます。uv のほかの設定もインストールに効きます（例: TLS を検査するネットワークでは `UV_SYSTEM_CERTS=1`）。

**自己学習。** D1A の `d1a.learning.feedback` による自己学習は、設定しない限りオフです。`FEEDBACK_LOG=<パス>` を設定すると、すべての判定を `decision_id` 付きで記録し、実際の結果（アウトカム）を `POST /v1/feedback` で受け取ります。`OUTCOME_CALIBRATOR=<ファイル>` を設定すると、そのアウトカムで求めたキャリブレーター（`python -m d1a.learning.feedback calibrate`）を適用し、ファイルが変わると読み込み直します。

**PR ラベルのアウトカム。** `LABEL_OUTCOMES=1`（`FEEDBACK_LOG` と一緒に）を設定すると、`scripts/pr_outcomes.py` を 15 分ごとに実行する LaunchAgent が加わります。PR ラベル付けエージェントの判定を `/Users/Shared/d1a/labeler-decisions.jsonl` から読み、そのアウトカムをモデルサーバーに送ります。アウトカムは、レビューボットがレビューしたヘッドに付けた種類と影響範囲のラベル（`src` reviewer）と、人が変えた種類・影響範囲・深刻度のラベル（`src` human。こちらが優先）です。ブラインド群の PR（ミラーの行に `"blind": true` とあり、ラベル付けが D1A の種類・影響範囲・深刻度の答えを付けなかったもの）では、レビューボットのラベルを `src` reviewer-blind として送ります。送るのはボット自身が付けたラベルだけで、作成者や人がそこに付けたラベルをボットの答えとして送ることはありません。これを読むかどうかは学習ページのソース設定で決まります。状態ファイルの隣の `outcomes-summary.json` に、群ごとの件数と、フラグやラベルがブラインド群の条件を破っている PR の一覧が出ます。Issue のラベル付けの判定は `FEEDBACK_LOG` から読み（state に `kind: github-issue` とあるもの）、同じタイトルと作成者の Issue 1件に対応付けます。Issue にはレビューがないので、アウトカムは人によるラベルの変更だけで、規則は同じです。判定は最初の1日は毎回、3日目までは1時間ごと、14日目までは6時間ごとに確かめ、期間が終わって1日を過ぎたものはもう確かめません。GitHub には何も書き込みません。ログは `~/Library/Logs/d1a-outcomes.log` です。モデルサーバーが受け付けないアウトカム（422。例: 判定ログにもうない判定）は飛ばし、ほかは送ります。サーバーにつながらないときはその回を止めますが、それまでに送ったものは記録します。各アウトカムには `group` `<repo>#<number>` が付くので、1つの PR や Issue で付け直された判定は、まとめて1つの根拠として数えます。

**自己学習のティック。** `OUTCOME_CALIBRATOR` も設定すると、2つ目の LaunchAgent（`io.github.jonpol01.d1a-promote`）が D1A の自己学習のティックを 15 分ごとに実行します（`python -m d1a.learning.feedback tick <FEEDBACK_LOG> --calibrator <OUTCOME_CALIBRATOR> --server <モデルサーバー> --trained-dir .demo/trained`、d1a#233）。設定は `.demo/learning.json` から読みます。このファイルは `install` が一度だけ作ります。アウトカムの出どころは reviewer と human、質問は type・blast・sev で、ほかは現在の既定値です（新しいアウトカム 10 件ごと、または毎日 04:00 にゲート。どちらも前回のゲート実行からアウトカムが 5 割増えてから。当てはめには 20 件以上のアウトカム、PR の 30% を検証用に取り置き、昇格には検証用の PR が 30 件以上必要。d1a#364）。モデルを切り替えた後は、以前のモデルの判定のうちアウトカムのあるものを、待っているリクエストがない間だけ1件ずつモデルサーバーで再生し、新しいモデルがそれを持った状態で始められるようにします。新しいモデルの学習に使った PR や state は再生せず、`.demo/trained` にそのモデルの完全な学習マニフェストがなければ何も再生しません。そのうえで設定に従って昇格ゲートを実行し、検証用の PR で効果が確かめられた質問についてだけキャリブレーターを書き出します。モデルサーバーは再起動なしでそのファイルを読み込みます。どの質問もゲートを通るまでは、ファイルがなくてもかまいません。ログは `~/Library/Logs/d1a-promote.log`、レポートは `FEEDBACK_LOG` と同じ場所の `learning-status.json` です。

**学習ページ。** `/learning`（プロキシの下では `/d1a/learning`）には、これらの設定と編集フォーム、質問ごとのアウトカムとあと何件必要か、最近の実行（各ゲートが検出できた最小の log-loss の改善つき）、設定の変更履歴が表示されます。変更は D1A 自身の検証を通り、範囲外の値は拒否されます。`outcomes.enabled` を false にすると `pr_outcomes.py` も止まります。判定の記録そのものは、このページではなく `FEEDBACK_LOG` で設定します。`/review` とアウトカムの送信がそのログを読むためです。すべての設定は D1A の [docs/CONFIGURATION.md](https://github.com/jonpol01/d1a/blob/main/docs/CONFIGURATION.md#self-learning) にあります。再生した判定は、アウトカムの送信にも `/review` にも現れません。

**PR ラベルの確認。** `LABEL_OUTCOMES=1` では、Web アプリが PR ラベルの確認ページ `/review`（プロキシの下では `/d1a/review`）も提供します。ラベラーの判定にレビューボットのアウトカムがあるプルリクエストを 50 件選びます。半分は D1A とレビュアーで種類か影響範囲が食い違うもの、半分は一致するもので、片方が足りないときはもう片方で埋めます。各 PR について、タイトル、作成者、統計、本文の冒頭と、質問ごとの D1A とレビュアーのラベル（深刻度は D1A のものだけ）を表示します。人は正しいラベルを選ぶか、「分からない」を選んでレビュアーのラベルをそのままにします。各回答は `src` human と PR の `group` を付けて `POST /v1/feedback` に送られます。この2つはルートが設定し、抽出された判定とその選択肢だけを受け付けます。進み具合（50 件中）は判定ログから読み直すので、再起動しても残ります。Mac の外に出るのは表示した項目だけです。スモークテストはこのページとルートを、読み取りだけで確かめます。

**書き込みトークン。** トークンがないと、Web アプリに届く人なら誰でも学習ページの設定を変え、`/review` でラベルを送れます。`.demo/mini.env` に `WRITE_TOKEN`（`A-Z a-z 0-9 . _ ~ -` の 16 文字以上。例: `openssl rand -hex 24`）を加えて `./mini.sh update` を実行すると、両方の書き込みと、ラベル確認の抽出結果の取得にトークンが必要になります。ブラウザーごとに一度だけ尋ね、そのブラウザーに保存します。トークンはファイルに書いてください。コマンドラインで `update` に渡しただけでは、その回にしか使われません（`mini.sh` が警告します）。`mini.sh` はこのファイルと Web アプリの LaunchAgent を自分のユーザーだけが読めるようにし、トークンを表示しません。スモークテストは、トークンのないリクエストをラベル確認が拒否することを確かめます。トークンで守れないものは [SECURITY.md](SECURITY.md) にあります。

**ディスクに余裕がないときのモデルの切り替え。** 一部の重みだけが変わった新しいモデルは古いモデルとファイルを共有します（v0.5 → v0.6 のダウンロードは 7.5 GB のうち 4.9 GB）。ダウンロードの前に、Hub で 2 つのリビジョンの LFS の sha256 を比べてください。新しいモデルが動いてスモークテストに通るまで、古いバージョンはキャッシュに残します。両方が入らないときは、サーバーを止め、古いバージョンにしかないファイルだけを削除し、ダウンロードして全ファイルの sha256 を Hub と照合してから `./mini.sh reinstall` を実行し、そのマシンでベースラインを記録します。ロールバックは `MODEL_RUN=<repo>@<旧タグ>` で再インストールすることで、削除したファイルは再ダウンロードされます。常時稼働の Mac の Hugging Face キャッシュは実データを共有ストア `~/.cache/huggingface/hub/blobs/<xx>/<hash>` にシンボリックリンク経由で置いているため、リポジトリの `blobs/<sha256>` を消しても容量は空きません。`~/.cache` 以下のシンボリックリンクから参照されていないことを確かめてから、共有ストアのファイルを削除してください。

**モデルは必要なときに読み込みます。** モデルサーバーは、リクエストが `IDLE_UNLOAD` 秒（600。`0` で常に読み込んだまま）来ないとモデルを解放し、次のリクエストで数秒かけて読み込み直します。メモリに載っているかどうかは `./mini.sh status` で分かります。

**写真チェック・音声トリアージ・動画チェック。** `.demo/mini.env` に `MEDIA=1` と、画像・音声エンコーダーを含む `MODEL_RUN`（`JohnP1/d1a-e4b-mlx-q8@v0.3` か `JohnP1/d1a-e2b-mlx-q8`）を設定し、`./mini.sh reinstall` を実行してください。同じモデルサーバーの同じモデルが答えます。エンコーダー（約 1 GB）は最初の写真・音声・動画のリクエストで読み込まれ、モデルと一緒に解放されます。`MEDIA=0` にすると使いません（以前の版は2つ目のモデルを持つ3つ目の LaunchAgent `io.github.jonpol01.d1a-media` を動かしていました。`install` と `reinstall` がそれを取り除きます）。

**LM Studio のポートで OpenAI 形式のアプリに答える。** `.demo/mini.env` に `OPENAI_PORT=1234` を設定して `./mini.sh reinstall` を実行すると、3つ目の LaunchAgent `io.github.jonpol01.d1a-openai`（`scripts/openai_port.mjs`）が、モデルサーバーの OpenAI 形式のルートを `OPENAI_HOST:OPENAI_PORT`（既定は `::`。LM Studio と同じく IPv4 と IPv6 のすべてのアドレス）で公開します。そこで LM Studio のサーバーを使っていたアプリ（mem0、n8n、チャット UI）は、設定を変えずに D1A につながります。公開するのは `POST /v1/chat/completions`（ストリーミングも可）、`POST /v1/embeddings`、`GET /v1/models` だけで、LM Studio と同じくキーは要りません。System One のルートと `/v1/feedback` は、モデルサーバーの 127.0.0.1 のポートにとどまります。`GET /v1/models` は、提供中のモデルの `run` とキャリブレーターのファイル（ローカルのパスのこともあります）を LAN に見せます。チャットには、指示チューニング済みのベースに載せた、アダプターを統合していないチャット版の `MODEL_RUN` が必要です（D1A の [docs/USAGE.md「Chat with D1A」](https://github.com/jonpol01/d1a/blob/main/docs/USAGE.md#chat-with-d1a)）。クライアントがどのモデル名を指定しても、このモデルが答えます。埋め込みには `EMBED_GGUF=<GGUF の埋め込みモデル>` が必要です（例: LM Studio が使っているのと同じ `nomic-embed-text-v1.5.Q4_K_M.gguf`。以前に保存したベクトルとそのまま比べられます）。これを設定すると D1A の `embed` エクストラもインストールされます。先に LM Studio 自身のサーバーを止めてください。1つのポートを使えるのは、LM Studio かこの LaunchAgent のどちらか一方だけです。`OPENAI_PORT` を設定すると、スモークテスト（`./mini.sh smoke`、および `install`・`reinstall`・`update` の後）は `scripts/openai_smoke.mjs` でこのポートも確かめます。実際のリクエストで、アプリが頼っていることを確認します。モデル一覧、指示に従うチャットと足し算の答え、stop 文字列、`[DONE]` で終わる分割ストリーミング、ツール名と都市名の入ったツール呼び出し、`max_tokens` で途中で切れたツール呼び出しが本文にマークアップを残さないこと、JSON モード、長さ 1 で毎回同じで似た文ほど近く、base64（n8n など Node のクライアントが使う形式）でも同じ値になる埋め込みです。`--decide` を付けると、チャット中に送った判定も `--wait-limit-ms`（30 秒）以内に答えることを確かめます。System One と feedback のルートはこのポートでは 404 を返すこと、モデルサーバーの判定がチャットの前後で同じであることも確かめます。`EMBED_REF=<ファイル>`（`{"texts": [...], "vectors": [...]}`。例: 同じ GGUF に対する LM Studio のベクトル）を設定すると、提供中の埋め込みがそれと一致すること（コサイン 0.999 以上）も確かめます。手動では `node scripts/openai_smoke.mjs http://127.0.0.1:1234 --decide http://127.0.0.1:8009` で実行できます。

**チャットのプロンプトの上限。** `.demo/mini.env` に `CHAT_CONTEXT=32768` を設定して `./mini.sh update` を実行すると、チャットのプロンプトと `max_tokens` の合計に上限を設けます（d1a の `D1A_CHAT_CONTEXT`）。それより長いリクエストにはすぐに 400 を返します。Hermes はこれを受けて履歴を圧縮するので、1つのモデルが何分もふさがって他のチャットが待たされることはありません（2026-10-21 には 237k トークンのプロンプトがモデルを 16 分ふさぎました）。設定しなければ、モデル自身のコンテキスト（D1A-E4B-it では 131,072）が上限です。

**チャットのルート。** `.demo/mini.env` に `ROUTES=<ファイル>` を設定して `./mini.sh update` を実行すると、d1a の `D1A_ROUTES` をモデルサーバーに渡します。レビューを頼むチャットや大きなモデルが要るチャットはファイルにある送り先へ送り、それ以外は D1A が答えます（d1a の docs/USAGE.md「Route chats to other models」）。ファイルには送り先の URL と鍵ファイルのパスを書き、リポジトリには入れません。設定しなければ、すべてのチャットに D1A が答えます。

**リバースプロキシの下、サブパスで公開する場合。** `D1A_BASE_PATH=/d1a` でビルドすると（初回のインストールでは `D1A_BASE_PATH=/d1a ./mini.sh install`。`.demo/mini.env` ができた後はそのファイルが記録なので、そこに設定してください。食い違うコマンドラインの値は、警告を出して無視されます）、ページ、アセット、モデル API のプロキシ（`/d1a/model/...`）、`/d1a/api/hw` のすべてが `/d1a` の下で提供されます。プロキシでは `/d1a` で始まるパスを、パスを変えずに `http://127.0.0.1:3031` に転送してください（例: `http://<your-mac-ip>/d1a`）。`next build` と `next start` の両方に同じ `D1A_BASE_PATH` が必要です（mini.sh は両方に設定します）。`.demo/mini.env` を書き換えたら `./mini.sh update` で反映します。

**写真・音声・動画に答えないモデルサーバーの場合。** PyTorch の D1A サーバーは、デモ 10・11・13 に2つ目のプロセス（`d1a.serving.media`）がないと答えられません。それがないサーバーの隣では `MEDIA_DEMOS=0` でビルドしてください（`MEDIA_DEMOS=0 npm run build`）。ページはこの3つのデモを外し、失敗するだけのデモを見せません。見出しの数も表示するデモの数になります。

## 必要なもの・制限事項・トラブルシューティング

メモリや速度の目安、LM Studio モード、制限事項、トラブルシューティング、開発手順は [README.md](README.md)（英語）を参照してください。要点: Apple Silicon（MLX、既定）ではダウンロード約 4 GB、メモリ約 3〜4 GB です。それ以外（PyTorch）ではモデルサーバーがアイドル時に約 12 GB、ピーク時に約 15 GB のメモリを使います（M1 Max 64 GB、PyTorch MPS で計測）。学習データは主に英語で、v0.6 から日本語（JGLUE）が加わりました。

## リリース

バージョンは [セマンティック バージョニング](https://semver.org/lang/ja/) に従い、[GitHub](https://github.com/jonpol01/d1a-playground/releases) で公開します。各バージョンの変更点は [CHANGELOG.md](CHANGELOG.md)（英語）にあります。リリースの手順: CHANGELOG.md にそのバージョンの節を手で書き、`package.json` に同じバージョンを設定し（`npm version X.Y.Z --no-git-tag-version`）、マージしてからタグ `vX.Y.Z` を push します。CI が3つの一致を確認し、アプリをビルドして、その節を本文にしたリリースを公開します。

## クレジットとライセンス

- Jared Palmer による [Kev](https://github.com/jaredpalmer/kev)（Apache-2.0）: モデルの構造、学習と配信のコード、System One API のクライアント、このアプリの元になったプレイグラウンド。変更して取り込んだファイルにはその旨のヘッダーがあり、[NOTICE](NOTICE) に一覧があります。
- Google による [Gemma 4](https://huggingface.co/google/gemma-4-E2B)（Apache-2.0）: チェックポイントのベースモデル。
- このプレイグラウンド、Kev の Gemma 4 対応、[JohnP1/d1a-e2b](https://huggingface.co/JohnP1/d1a-e2b) チェックポイント: John Soliva（[jonpol01](https://github.com/jonpol01)）。

Apache License 2.0 で提供しています。[LICENSE](LICENSE) と [NOTICE](NOTICE) を参照してください。
