/**
 * `278-4-874793-01-2` 形式のISDN表記。
 * グループ記号などの桁数は一定でないため、ハイフンで分割して各要素を取り出す。
 */
const ISDN_PATTERN = /^(?:ISDN\s*)?(27[89])-(\d+)-(\d+)-(\d+)-(\d)$/;

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

/**
 * ゼロ幅文字を除去し、連続する空白を1つにして前後を削る。
 * NFKC正規化は作品名を書き換えてしまうため行わない。
 *
 * @param text - 整形前の文字列
 * @returns 整形後の文字列
 */
export const clean = (text: string): string =>
  text
    .replace(/[\u200B-\u200D\u2060\uFEFF]/g, "")
    .replace(/\s+/g, " ")
    .trim();

/**
 * ISDN表記を分解する。
 *
 * @param text - `278-4-874793-01-2`(先頭に `ISDN` が付いていてもよい)
 * @returns 数値のISDNと、サークルコード(`グループ記号-登録者記号`)。形式が不正なら null
 */
export const parseIsdn = (text: string): { isdn: number; circleCode: string } | null => {
  const match = ISDN_PATTERN.exec(text);
  if (!match) return null;

  const [, prefix, group, registrant, publication, check] = match;
  const digits = prefix + group + registrant + publication + check;
  if (digits.length !== 13) return null;

  return { isdn: Number(digits), circleCode: `${group}-${registrant}` };
};

/**
 * `YYYY-MM-DD` 形式の日付だけを受け付ける。
 *
 * @param text - 日付の文字列
 * @returns 形式が正しければそのまま、そうでなければ null
 */
export const toDate = (text: string | undefined): string | null =>
  text && DATE_PATTERN.test(text) ? text : null;
