import { formatIsdn } from "@/lib/isdn";
import { describe, expect, it } from "vite-plus/test";

describe("formatIsdn", () => {
  it.each([
    [2784874793012, "4-874793", "278-4-874793-01-2"],
    // グループ記号・登録者記号の桁数が違っても、サークルコードの桁数に合わせて区切る
    [2788988512019, "89-88512", "278-89-88512-01-9"],
    [2780874195016, "0-874195", "278-0-874195-01-6"],
  ])("%d(%s)は %s になる", (isdn, circleCode, expected) => {
    expect(formatIsdn(isdn, circleCode)).toBe(expected);
  });

  it("ハイフンを除くと、元の13桁になる", () => {
    expect(formatIsdn(2784874793012, "4-874793").replaceAll("-", "")).toBe("2784874793012");
  });
});
