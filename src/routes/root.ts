import { Hono } from "hono";

/** ルート(`/`)のルート。API の概要と、エンドポイントの案内を返す。 */
export const rootRoutes = new Hono();

rootRoutes.get("/", (c) =>
  c.json({
    name: "isdn-api",
    description: "国際標準同人誌番号(ISDN)の登録情報を取得できる、非公式の読み取り専用APIです。",
    notice: "Japan ISDN Agency とは無関係です。データの出典は isdn.jp です。",
    repository: "https://github.com/ryohidaka/isdn-api",
    endpoints: {
      works: "/v1/isdn",
    },
  }),
);
