import { PageInfo } from "@/schema/common";

/**
 * 配列を `page` と `limit` で切り出す。
 * 最終ページより先を指定した場合は、空配列を返す(エラーにはしない)。
 *
 * @param items - 切り出し元の配列
 * @param page - ページ番号(1始まり)
 * @param limit - 1ページあたりの件数
 * @returns 該当ページの要素と、ページ情報
 */
export const paginate = <T>(
  items: readonly T[],
  page: number,
  limit: number,
): { data: T[]; page: PageInfo } => {
  const start = (page - 1) * limit;
  return {
    data: items.slice(start, start + limit),
    page: { page, limit, total: items.length, total_pages: Math.ceil(items.length / limit) },
  };
};
