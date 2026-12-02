import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { DATA_DIR, FILES } from "./config";
import { Dataset } from "./types";

/** 配列を、1要素1行のJSON文字列にする(gitの差分が読みやすい)。 */
const serialize = (items: readonly unknown[]): string =>
  `[\n${items.map((item) => `  ${JSON.stringify(item)}`).join(",\n")}\n]\n`;

/**
 * 内容が変わったときだけ書き込む。親ディレクトリが無ければ作る。
 *
 * @param dir - 出力先ディレクトリ
 * @param path - `data/` からの相対パス
 * @param content - ファイルの内容
 * @returns 書き込んだら true
 */
const writeIfChanged = async (dir: URL, path: string, content: string): Promise<boolean> => {
  const url = new URL(path, dir);
  if ((await readFile(url, "utf8").catch(() => null)) === content) return false;
  await mkdir(new URL(".", url), { recursive: true });
  await writeFile(url, content);
  return true;
};

/**
 * データを `data/` に書き出す。変更があったファイルだけを書き込み、
 * 1つでも変更があったときだけ `meta.json` を更新する。
 *
 * @param dataset - `data/` からの相対パス → ファイルに書く配列
 * @param total - 作品の総数(`meta.json` に記録する)
 * @param dir - 出力先ディレクトリ(既定は `data/`)
 * @returns 変更があれば true
 */
export const writeDataset = async (
  dataset: Dataset,
  total: number,
  dir: URL = DATA_DIR,
): Promise<boolean> => {
  const files = [...dataset]
    .map(([path, items]) => [path, serialize(items)] as const)
    .sort(([a], [b]) => (a < b ? -1 : 1));

  let changed = false;
  for (const [path, content] of files) {
    changed = (await writeIfChanged(dir, path, content)) || changed;
  }
  if (!changed) return false;

  const hash = createHash("sha256");
  for (const [path, content] of files) hash.update(path).update(content);

  const meta = { generated_at: new Date().toISOString(), total, source_hash: hash.digest("hex") };
  await writeFile(new URL(FILES.meta, dir), `${JSON.stringify(meta, null, 2)}\n`);
  return true;
};
