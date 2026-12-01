import * as cheerio from "cheerio/slim";
import type { Work } from "../types";
import { clean, parseIsdn, toDate } from "../util";

/**
 * 一覧ページのHTMLから作品を抽出する。
 *
 * 構造: `table.list` の各 `<tr>` が1作品で、列は
 * ISDN(`td.disp-isdn`) / 作品名 / 発行者名 / 発行日(`td.issue-date`)。
 * 同一ISDNが複数ある場合は、後に出現した行が優先される。
 *
 * @param html - `list.php` のHTML
 * @returns ISDN昇順の作品一覧
 */
export const parseList = (html: string): Work[] => {
  const $ = cheerio.load(html);
  const works = new Map<number, Work>();

  $("table.list tr").each((_, tr) => {
    const row = $(tr);

    const parsed = parseIsdn(clean(row.children("td.disp-isdn").text()));
    if (!parsed) return; // ヘッダ行など

    const cells = row.children("td");
    const title = clean(cells.eq(1).text());
    if (!title) return;

    works.set(parsed.isdn, {
      isdn: parsed.isdn,
      title,
      circle: { code: parsed.circleCode, name: clean(cells.eq(2).text()) },
      issue_date: toDate(clean(row.children("td.issue-date").text())),
    });
  });

  return [...works.values()].sort((a, b) => a.isdn - b.isdn);
};
