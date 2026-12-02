import { z } from "@hono/zod-openapi";
import { PageInfoSchema } from "./common";

/** 作品1件分。 */
export const WorkSchema = z
  .object({
    isdn: z
      .number()
      .int()
      .openapi({ description: "13桁のISDN(ハイフンなし)", example: 2784874793012 }),
    isdn_formatted: z.string().openapi({
      description: "表示用のISDN(ハイフン区切り)。データには保存せず、レスポンスで組み立てる",
      example: "278-4-874793-01-2",
    }),
    title: z.string().openapi({ description: "作品名", example: "物語のかけら ミッドナイト東京" }),
    circle: z.object({
      code: z.string().openapi({
        description: "サークルコード(ISDNのグループ記号と登録者記号をハイフンでつないだもの)",
        example: "4-874793",
      }),
      name: z.string().openapi({
        description:
          "この作品の発行者名(サークル名)。改名したサークルでは、作品ごとに異なる場合がある",
        example: "YOARUKIポケット文庫",
      }),
    }),
    issue_date: z.string().nullable().openapi({
      description: "発行日(YYYY-MM-DD)。未来日の場合がある",
      example: "2027-05-23",
    }),
  })
  .openapi("Work");

/** 作品一覧APIのレスポンス。 */
export const WorkListResponseSchema = z
  .object({
    data: z.array(WorkSchema),
    page: PageInfoSchema,
  })
  .openapi("WorkListResponse");
