import { FILES } from "./config";
import type { Dataset, Work } from "./types";

/**
 * 出力するデータ全体を組み立てる。
 * 出力するファイルを増やすときは、ここに項目を足す。
 *
 * @param input - 取得・解析済みのデータ
 * @returns `data/` からの相対パス → ファイルに書く配列
 */
export const buildDataset = (input: { works: Work[] }): Dataset =>
  new Map<string, readonly unknown[]>([[FILES.index, input.works]]);
