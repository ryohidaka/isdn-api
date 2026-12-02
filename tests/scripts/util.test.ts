import { describe, expect, it } from "vite-plus/test";
import { clean, parseIsdn, toDate } from "../../scripts/lib/util";

describe("clean", () => {
  it("ゼロ幅文字を取り除く", () => {
    expect(clean("エキタグ\u200B狂騒曲")).toBe("エキタグ狂騒曲");
  });

  it("連続する空白(改行・タブを含む)を1つにして、前後を削る", () => {
    expect(clean("  A \n\t B  ")).toBe("A B");
  });

  it("NFKC正規化はしない(全角英数はそのまま)", () => {
    expect(clean("ＡＢＣ１２３")).toBe("ＡＢＣ１２３");
  });
});

describe("parseIsdn", () => {
  it.each([
    ["278-4-874793-01-2", 2784874793012, "4-874793"],
    ["ISDN278-4-874793-01-2", 2784874793012, "4-874793"],
    ["ISDN 278-4-874793-01-2", 2784874793012, "4-874793"],
    // グループ記号・登録者記号の桁数は一定ではない
    ["278-89-88512-01-9", 2788988512019, "89-88512"],
    ["278-0-874195-01-6", 2780874195016, "0-874195"],
    ["279-4-874793-01-2", 2794874793012, "4-874793"],
  ])("%s を分解する", (text, isdn, circleCode) => {
    expect(parseIsdn(text)).toEqual({ isdn, circleCode });
  });

  it.each([
    ["", "空文字"],
    ["2784874793012", "ハイフンなし"],
    ["977-4-874793-01-2", "接頭記号が 278 / 279 以外"],
    ["278-4-874793-01", "要素が足りない"],
    ["278-4-87479-01-2", "13桁にならない"],
    ["作品名", "ISDNではない文字列"],
  ])("%j はISDNとして扱わない(%s)", (text) => {
    expect(parseIsdn(text)).toBeNull();
  });
});

describe("toDate", () => {
  it("YYYY-MM-DD 形式はそのまま返す", () => {
    expect(toDate("2027-05-23")).toBe("2027-05-23");
  });

  it.each(["2027/05/23", "2027-5-23", "20270523", "", " 2027-05-23"])("%j は null", (text) => {
    expect(toDate(text)).toBeNull();
  });

  it("undefined は null", () => {
    expect(toDate(undefined)).toBeNull();
  });
});
