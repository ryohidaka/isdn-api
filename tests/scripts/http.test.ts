import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test";
import { USER_AGENT } from "../../scripts/lib/config";
import { fetchHtml } from "../../scripts/lib/http";

const PAGE_URL = "https://example.test/page";

// リクエスト間隔の待機や再試行の待機で、実際に待たないように、タイマーを偽装する
beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("fetchHtml", () => {
  it("レスポンス本文を返し、User-Agent を付けて取得する", async () => {
    const fetchMock = vi.fn(async () => new Response("<p>ok</p>", { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);

    const promise = fetchHtml(PAGE_URL);
    await vi.runAllTimersAsync();

    await expect(promise).resolves.toBe("<p>ok</p>");
    expect(fetchMock).toHaveBeenCalledWith(
      PAGE_URL,
      expect.objectContaining({ headers: { "User-Agent": USER_AGENT } }),
    );
  });

  it("HTTPステータスが 2xx でないときは、エラーにする", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response("", { status: 503 })),
    );

    const promise = fetchHtml(PAGE_URL);
    const assertion = expect(promise).rejects.toThrow(`HTTP 503: ${PAGE_URL}`);
    await vi.runAllTimersAsync();

    await assertion;
  });
});
