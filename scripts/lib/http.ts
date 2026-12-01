import { USER_AGENT } from "./config";

/**
 * ページのHTMLを取得する。
 *
 * @param url - 取得するURL
 * @returns レスポンス本文
 * @throws HTTPステータスが成功(2xx)でない場合
 */
export const fetchHtml = async (url: string): Promise<string> => {
  const res = await fetch(url, { headers: { "User-Agent": USER_AGENT } });
  if (!res.ok) throw new Error(`HTTP ${res.status}: ${url}`);
  return res.text();
};
