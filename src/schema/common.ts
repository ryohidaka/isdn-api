import { z } from "@hono/zod-openapi";

/** `limit` を省略したときの件数。 */
export const DEFAULT_LIMIT = 20;

/** `limit` の上限。 */
export const MAX_LIMIT = 100;

/** 一覧APIのページネーション用クエリパラメータ。 */
export const PaginationQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1).openapi({
    description: "ページ番号(1始まり)",
    example: 1,
  }),
  limit: z.coerce.number().int().min(1).max(MAX_LIMIT).default(DEFAULT_LIMIT).openapi({
    description: "1ページあたりの件数",
    example: DEFAULT_LIMIT,
  }),
});

/** ページネーションの情報。 */
export const PageInfoSchema = z
  .object({
    page: z.number().int().openapi({ description: "現在のページ番号(1始まり)", example: 1 }),
    limit: z.number().int().openapi({ description: "1ページあたりの件数", example: DEFAULT_LIMIT }),
    total: z.number().int().openapi({ description: "全件数" }),
    total_pages: z.number().int().openapi({ description: "全ページ数" }),
  })
  .openapi("PageInfo");

export type PageInfo = z.infer<typeof PageInfoSchema>;

/** エラーレスポンス。 */
export const ErrorSchema = z
  .object({
    error: z.object({
      code: z.string().openapi({ description: "エラーコード", example: "INVALID_QUERY" }),
      message: z.string().openapi({ description: "エラーの説明" }),
    }),
  })
  .openapi("Error");
