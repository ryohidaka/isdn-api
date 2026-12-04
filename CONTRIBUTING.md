# Contributing

## 前提

- Node.js 26(`.node-version` と `mise.toml` で指定)
- [Vite+](https://viteplus.dev/guide/) のCLI(`vp`)。パッケージマネージャーは pnpm

## セットアップと開発

```sh
vp install      # 依存関係をインストール
vp run dev      # wrangler dev で起動(http://localhost:8787)
```

`vp dev` は Vite の組み込みコマンドで、`package.json` の `dev` スクリプトとは別物です。`wrangler dev` を起動するときは、`vp run dev` を使ってください。

## コマンド

| コマンド            | 内容                                               |
| ------------------- | -------------------------------------------------- |
| `vp run dev`        | `wrangler dev` でローカル起動                      |
| `vp test`           | テスト                                             |
| `vp check`          | フォーマット・Lint・型チェック(`--fix` で自動修正) |
| `vp run sync`       | isdn.jp からデータを取得して、`data/` を更新       |
| `vp run cf-typegen` | Worker の型を生成                                  |
| `vp run deploy`     | デプロイ                                           |

## ディレクトリ構成

```txt
data/                             生成物(手で編集しない)
scripts/                          データの取得と、OpenAPIの生成(Worker には含めない)
src/                              Worker(Hono)
├── lib/                          ページネーション、キャッシュ、表示用ISDNなど
├── routes/                       エンドポイント
└── schema/                       zod のスキーマ(バリデーション・型・OpenAPI の元)
test/                             テスト(`scripts/` と `src/` に対応)
```

## データの生成

```sh
vp run sync
```

- `data/` は生成物です。手で編集せず、このコマンドで更新します。
- isdn.jp への負荷を抑えるため、リクエストの間隔を空け(既定 500ms)、失敗時は再試行します。間隔は、環境変数 `SYNC_INTERVAL_MS` で変更できます。必要なときだけ実行してください。

## テスト

```sh
vp test
```

テストは、`vite-plus/test` から import します。isdn.jp へ実際にアクセスするテストは、書かないでください(HTMLは、テスト内の文字列で用意します)。

## デプロイ

```sh
vp run deploy
```

## コミットメッセージ

[Conventional Commits](https://www.conventionalcommits.org/) の形式で、説明は日本語で書きます。

```txt
feat(api): 作品一覧API(GET /v1/isdn)を追加
fix(scripts): 発行日が空の行を読み飛ばす
docs: READMEを更新
build(deps): zod を追加
chore(data): データを同期
```

種別は、`feat` / `fix` / `docs` / `test` / `refactor` / `style` / `build` / `ci` / `chore` を使います。依存関係の変更は、`build(deps)` です。

## コードの規約

- JSON のキーとクエリパラメータは、スネークケース(`issue_date`、`total_pages`)です。
- 関数には、TSDoc を書きます。
- `src/` は、Worker としてバンドルされます。`scripts/` からは読み込みません。
- `data/*.json` を import するときは、`with { type: "json" }` を付けます。
- `scripts/` は、`vpx` で実行します。
