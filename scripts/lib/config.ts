/** isdn.jp のオリジン。 */
export const BASE_URL = "https://isdn.jp";

/** 登録作品一覧。 */
export const LIST_URL = `${BASE_URL}/list.php`;

/** 取得時の User-Agent。 */
export const USER_AGENT = "isdn-api-sync (+https://github.com/ryohidaka/isdn-api)";

/** 出力先ディレクトリ(`data/`)。 */
export const DATA_DIR = new URL("../../data/", import.meta.url);

/** `data/` 直下の出力ファイル名。 */
export const FILES = {
  index: "index.json",
  meta: "meta.json",
} as const;
