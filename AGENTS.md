# isdn-api

[国際標準同人誌番号(ISDN)](https://isdn.jp/)の登録情報を取得できる、非公式の読み取り専用API。Hono を Cloudflare Workers で動かし、データは isdn.jp から取得して `data/` の JSON として同梱する。実行時に、外部へアクセスしない。

## コマンド

- `vp run dev`: `wrangler dev` で起動(http://localhost:8787)。`vp dev` は Vite の組み込みで、別物
- `vp test` / `vp check`: テスト / フォーマット・Lint・型チェック。変更後は、両方を通す
- `vp run sync`: isdn.jp からデータを取得して、`data/` を更新(外部アクセスあり。必要なときだけ実行する)

## ディレクトリ

- `src/`: Worker(Hono)。`lib/`、`routes/`、`schema/`
- `scripts/`: データの取得と OpenAPI の生成。Worker には含めない
- `data/`: 生成物。**手で編集しない**
- `test/`: テスト。`scripts/` と `src/` に対応する

## 規約

- JSON のキーとクエリパラメータは、スネークケース(`issue_date`)。`data/*.json` と API のレスポンスで、同じキーを使い、変換層は作らない
- `isdn` は13桁の数値。ハイフン区切りの `isdn_formatted` は、`data/` に保存せず、レスポンスで組み立てる(`src/lib/isdn.ts`)
- ISDN のハイフンの位置は固定ではない(`278-4-874793-01-2`、`278-89-88512-01-9`)。サークルコード(`グループ記号-登録者記号`)の桁数から決める
- スキーマは `src/schema/` の zod(`@hono/zod-openapi`)を唯一の定義とし、バリデーション・型・OpenAPI をここから作る
- 一覧は `page` + `limit`(上限100)。最終ページより先は、空配列で 200
- エラーは `{ "error": { "code": "...", "message": "..." } }`。404 と 500 は Hono の既定に任せる
- `src/` の `data/*.json` の import には、`with { type: "json" }` を付ける
- 関数には、TSDoc を書く
- コミットメッセージは、Conventional Commits 形式で、説明は日本語。依存関係は `build(deps)`

## 注意

- isdn.jp への負荷を避ける。リクエストの間隔(既定 500ms)と User-Agent を変えない。テストでは、実際にアクセスしない
- `scripts/` は `vpx` で実行する(素の `node` では、拡張子なしの import が解決できない)

<!--VITE PLUS START-->

# Using Vite+, the Unified Toolchain for the Web

This project is using Vite+, a unified toolchain built on top of Vite, Rolldown, Vitest, tsdown, Oxlint, Oxfmt, and Vite Task. Vite+ wraps runtime management, package management, and frontend tooling in a single global CLI called `vp`. Vite+ is distinct from Vite, and it invokes Vite through `vp dev` and `vp build`. Run `vp help` to print a list of commands and `vp <command> --help` for information about a specific command.

Docs are local at `node_modules/vite-plus/docs` or online at https://viteplus.dev/guide/.

## Built-in Commands vs Scripts

`vp <name>` runs a built-in command. `vp run <name>` runs a `package.json` script or a `vite.config.ts` task. Scripts cannot overwrite built-ins, so `vp dev` and `vp run dev` may do different things. Check `package.json` and `vite.config.ts` first, and run `vp run <name>` when the project defines a script or task with that name.

## Running Scripts

Run TypeScript and JavaScript files with `vpx <file>`, for example `vpx ./scripts/seed.ts --dry-run`. It handles enums, decorators, JSX, and tsconfig `paths`, so do not add `tsx` or `ts-node` to run scripts. `vpx --watch <file>` reruns the file when a file it uses changes, in place of `tsx watch`. `vp node <file>` runs plain Node.js.

## Tool Versions

Run `vp toolchain` to show versions and relationships in the active Vite+
release. Add a tool name to select part of the graph. For example, run
`vp toolchain vite`. Use `--global` to ignore the local `vite-plus` package. Use
`vp why <package>` to show the package-manager dependency graph.

## Review Checklist

- [ ] Run `vp install` after pulling remote changes and before getting started.
- [ ] Run `vp check` and `vp test` to format, lint, type check and test changes.
- [ ] Check if there are `vite.config.ts` tasks or `package.json` scripts necessary for validation, run via `vp run <script>`.
- [ ] If setup, runtime, or package-manager behavior looks wrong, run `vp env doctor` and include its output when asking for help.

<!--VITE PLUS END-->
