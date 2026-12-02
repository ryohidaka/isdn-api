import { createRoute } from "@hono/zod-openapi";
import works from "../../data/index.json";
import { ErrorSchema, PaginationQuerySchema } from "@/schema/common";
import { WorkListResponseSchema } from "@/schema/work";
import { paginate } from "@/lib/pagination";
import { createRouter } from "@/lib/router";
import { formatIsdn } from "@/lib/isdn";

/** `GET /v1/isdn` のルート定義。バリデーション・型・OpenAPIスキーマの元になる。 */
const listRoute = createRoute({
  method: "get",
  path: "/v1/isdn",
  operationId: "listWorks",
  summary: "作品一覧",
  description:
    "登録作品を ISDN の昇順で返します。最終ページより先を指定した場合は、空配列を返します。",
  request: { query: PaginationQuerySchema },
  responses: {
    200: {
      description: "作品一覧",
      content: { "application/json": { schema: WorkListResponseSchema } },
    },
    400: {
      description: "クエリパラメータが不正",
      content: { "application/json": { schema: ErrorSchema } },
    },
  },
});

/** 作品(ISDN)関連のルート。 */
export const worksRoutes = createRouter();

worksRoutes.openapi(listRoute, (c) => {
  const { page, limit } = c.req.valid("query");
  const { data, page: pageInfo } = paginate(works, page, limit);

  return c.json(
    {
      data: data.map((work) => ({
        isdn: work.isdn,
        isdn_formatted: formatIsdn(work.isdn, work.circle.code),
        title: work.title,
        circle: work.circle,
        issue_date: work.issue_date,
      })),
      page: pageInfo,
    },
    200,
  );
});
