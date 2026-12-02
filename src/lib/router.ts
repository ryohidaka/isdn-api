import { OpenAPIHono } from "@hono/zod-openapi";

/**
 * ルーターを作る。クエリの検証に失敗したときは、統一形式の 400 `INVALID_QUERY` を返す。
 *
 * @returns OpenAPI対応のルーター
 */
export const createRouter = () =>
  new OpenAPIHono({
    defaultHook: (result, c) => {
      if (!result.success) {
        const message = result.error.issues
          .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
          .join("; ");
        return c.json({ error: { code: "INVALID_QUERY", message } }, 400);
      }
    },
  });
