import { buildDataset } from "./lib/build";
import { LIST_URL } from "./lib/config";
import { fetchHtml } from "./lib/http";
import { writeDataset } from "./lib/output";
import { parseList } from "./lib/parsers/list";

const main = async (): Promise<void> => {
  const works = parseList(await fetchHtml(LIST_URL));

  const changed = await writeDataset(buildDataset({ works }), works.length);
  console.log(changed ? `updated: ${works.length} works` : "no changes");
};

await main();
