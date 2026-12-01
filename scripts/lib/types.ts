/** `list.php` の1行分。 */
export type Work = {
  isdn: number;
  title: string;
  circle: {
    /** `グループ記号-登録者記号`(例: `4-874793`)。 */
    code: string;
    /** サークル名(発行者名)。 */
    name: string;
  };
  /** 発行日(YYYY-MM-DD)。形式が不正なら null。未来日の場合がある。 */
  issue_date: string | null;
};

/**
 * 出力するデータ全体。`data/` からの相対パス → そのファイルに書く配列。
 * 出力するファイルを増やすときは、この表に項目を足す。
 */
export type Dataset = Map<string, readonly unknown[]>;
