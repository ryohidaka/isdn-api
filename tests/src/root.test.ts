import app from "@/index";
import { describe, expect, it } from "vite-plus/test";

type Root = {
  name: string;
  notice: string;
  endpoints: Record<string, string>;
};

const getRoot = async (): Promise<{ res: Response; body: Root }> => {
  const res = await app.request("/");
  return { res, body: (await res.json()) as Root };
};

describe("GET /", () => {
  it("APIの案内を、JSONで返す", async () => {
    const { res, body } = await getRoot();

    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toContain("application/json");
    expect(body.name).toBe("isdn-api");
    expect(body.notice).toContain("Japan ISDN Agency");
  });

  it("案内に載っているエンドポイントは、実際に存在する", async () => {
    const { body } = await getRoot();

    expect(Object.keys(body.endpoints).length).toBeGreaterThan(0);
    for (const path of Object.values(body.endpoints)) {
      expect((await app.request(path)).status, path).toBe(200);
    }
  });
});
