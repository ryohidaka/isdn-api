import { describe, expect, it } from "vite-plus/test";
import works from "../../data/index.json";
import app from "@/index";

type Work = (typeof works)[number];

type ListResponse = {
  data: Work[];
  page: { page: number; limit: number; total: number; total_pages: number };
};

const get = (query = ""): Promise<Response> => Promise.resolve(app.request(`/v1/isdn${query}`));

const json = async (query = ""): Promise<ListResponse> => {
  const res = await get(query);
  return (await res.json()) as ListResponse;
};

const isdns = (list: { isdn: number }[]): number[] => list.map((work) => work.isdn);

describe("GET /v1/isdn", () => {
  it("既定値(page=1, limit=20)で、作品一覧を返す", async () => {
    const res = await get();

    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toContain("application/json");

    const body = (await res.json()) as ListResponse;
    expect(body.page).toEqual({
      page: 1,
      limit: 20,
      total: works.length,
      total_pages: Math.ceil(works.length / 20),
    });
    expect(isdns(body.data)).toEqual(isdns(works.slice(0, 20)));
  });

  it("作品の形が正しい", async () => {
    const [work] = (await json("?limit=1")).data;

    expect(work).toMatchObject({
      isdn: expect.any(Number),
      title: expect.any(String),
      circle: { code: expect.any(String), name: expect.any(String) },
    });
    expect(work.issue_date === null || typeof work.issue_date === "string").toBe(true);
  });

  it("page と limit でデータを切り出す", async () => {
    const body = await json("?page=3&limit=5");

    expect(body.page).toMatchObject({ page: 3, limit: 5 });
    expect(isdns(body.data)).toEqual(isdns(works.slice(10, 15)));
  });

  it("ISDN昇順で返す", async () => {
    const list = isdns((await json("?limit=100")).data);

    expect(list).toEqual([...list].sort((a, b) => a - b));
  });

  it("最終ページより先を指定すると、空配列を返す(エラーにはしない)", async () => {
    const res = await get("?page=999999");

    expect(res.status).toBe(200);
    expect(((await res.json()) as ListResponse).data).toEqual([]);
  });

  it("limit の上限は 100", async () => {
    expect((await get("?limit=100")).status).toBe(200);
    expect((await get("?limit=101")).status).toBe(400);
  });

  it.each(["page=0", "page=-1", "page=abc", "limit=0", "limit=101", "limit=1.5"])(
    "?%s は 400 INVALID_QUERY",
    async (query) => {
      const res = await get(`?${query}`);

      expect(res.status).toBe(400);
      expect(await res.json()).toEqual({
        error: { code: "INVALID_QUERY", message: expect.any(String) },
      });
    },
  );
});
