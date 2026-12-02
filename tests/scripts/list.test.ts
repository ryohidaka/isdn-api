import { describe, expect, it } from "vite-plus/test";
import { parseList } from "../../scripts/lib/parsers/list";

/** `table.list` の1行。 */
const row = (isdn: string, title: string, circle: string, date: string): string => `
  <tr>
    <td class="disp-isdn"><a href="/${isdn.replaceAll("-", "")}">${isdn}</a></td>
    <td>${title}</td>
    <td>${circle}</td>
    <td class="issue-date">${date}</td>
  </tr>`;

/** `table.list` を含むページ。 */
const page = (...rows: string[]): string => `
  <table class="list">
    <tr><th>ISDN</th><th>作品名</th><th>発行者名</th><th>発行日</th></tr>
    ${rows.join("\n")}
  </table>`;

describe("parseList", () => {
  it("作品名・サークル・発行日を抽出する", () => {
    const html = page(
      row(
        "278-4-874793-01-2",
        "物語のかけら ミッドナイト東京",
        "YOARUKIポケット文庫",
        "2027-05-23",
      ),
    );

    expect(parseList(html)).toEqual([
      {
        isdn: 2784874793012,
        title: "物語のかけら ミッドナイト東京",
        circle: { code: "4-874793", name: "YOARUKIポケット文庫" },
        issue_date: "2027-05-23",
      },
    ]);
  });

  it("ISDN昇順に並べる", () => {
    const html = page(
      row("278-89-88512-01-9", "C", "サークルC", "2026-11-10"),
      row("278-4-882671-03-6", "B", "サークルB", "2026-11-30"),
      row("278-4-874793-01-2", "A", "サークルA", "2027-05-23"),
    );

    expect(parseList(html).map((work) => work.isdn)).toEqual([
      2784874793012, 2784882671036, 2788988512019,
    ]);
  });

  it("グループ記号が2桁のISDNも抽出する", () => {
    const [work] = parseList(page(row("278-89-88512-01-9", "作品", "サークル", "2026-11-10")));

    expect(work.isdn).toBe(2788988512019);
    expect(work.circle.code).toBe("89-88512");
  });

  it("作品名のゼロ幅文字と、連続する空白を整える", () => {
    const [work] = parseList(
      page(row("278-4-874793-01-2", "エキタグ\u200B  狂騒曲", "サークル", "2027-05-23")),
    );

    expect(work.title).toBe("エキタグ 狂騒曲");
  });

  it.each(["2027/05/23", ""])("発行日が %j のときは null", (date) => {
    const [work] = parseList(page(row("278-4-874793-01-2", "作品", "サークル", date)));

    expect(work.issue_date).toBeNull();
  });

  it("作品名が空の行は無視する", () => {
    expect(parseList(page(row("278-4-874793-01-2", "", "サークル", "2027-05-23")))).toEqual([]);
  });

  it("ISDNではない行は無視する", () => {
    expect(parseList(page(row("未登録", "作品", "サークル", "2027-05-23")))).toEqual([]);
  });

  it("同一ISDNは、後の行が優先される", () => {
    const html = page(
      row("278-4-874793-01-2", "古い作品名", "サークル", "2027-05-23"),
      row("278-4-874793-01-2", "新しい作品名", "サークル", "2027-05-23"),
    );

    const works = parseList(html);
    expect(works).toHaveLength(1);
    expect(works[0].title).toBe("新しい作品名");
  });

  it("table.list 以外の表は対象外", () => {
    const other = `<table>${row("278-4-874793-01-2", "作品", "サークル", "2027-05-23")}</table>`;

    expect(parseList(other)).toEqual([]);
  });

  it("作品が1件もなくても、空配列を返す(エラーにはしない)", () => {
    expect(parseList("<p>empty</p>")).toEqual([]);
  });
});
