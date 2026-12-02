/** 接頭記号(278 / 279)の桁数。 */
const PREFIX_LENGTH = 3;

/**
 * ISDN(13桁の数値)を、ハイフン区切りの表示用文字列にする。
 *
 * ハイフンの位置は、サークルコード(`グループ記号-登録者記号`)の桁数から決まる。
 * 出版物記号は、13桁から接頭記号・グループ記号・登録者記号・チェックデジット(1桁)を引いた残り。
 *
 * @param isdn - 13桁のISDN
 * @param circleCode - サークルコード(例: `4-874793`)
 * @returns 例: `278-4-874793-01-2`
 */
export const formatIsdn = (isdn: number, circleCode: string): string => {
  const digits = String(isdn);
  const [group = "", registrant = ""] = circleCode.split("-");

  const groupEnd = PREFIX_LENGTH + group.length;
  const registrantEnd = groupEnd + registrant.length;

  return [
    digits.slice(0, PREFIX_LENGTH),
    digits.slice(PREFIX_LENGTH, groupEnd),
    digits.slice(groupEnd, registrantEnd),
    digits.slice(registrantEnd, -1),
    digits.slice(-1),
  ].join("-");
};
