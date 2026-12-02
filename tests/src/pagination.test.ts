import { paginate } from "@/lib/pagination";
import { describe, expect, it } from "vite-plus/test";

const items = Array.from({ length: 25 }, (_, i) => i + 1);

describe("paginate", () => {
  it("指定したページの要素を返す", () => {
    expect(paginate(items, 1, 10)).toEqual({
      data: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
      page: { page: 1, limit: 10, total: 25, total_pages: 3 },
    });
  });

  it("最後のページは、残りの要素だけを返す", () => {
    expect(paginate(items, 3, 10).data).toEqual([21, 22, 23, 24, 25]);
  });

  it("最終ページより先は、空配列を返す(total_pages はそのまま)", () => {
    expect(paginate(items, 4, 10)).toEqual({
      data: [],
      page: { page: 4, limit: 10, total: 25, total_pages: 3 },
    });
  });

  it("件数がちょうど割り切れるときは、余分なページを作らない", () => {
    expect(paginate(items.slice(0, 20), 1, 10).page.total_pages).toBe(2);
  });

  it("空配列のときは、total_pages が 0", () => {
    expect(paginate([], 1, 10)).toEqual({
      data: [],
      page: { page: 1, limit: 10, total: 0, total_pages: 0 },
    });
  });
});
