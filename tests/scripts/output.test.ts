import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { afterEach, beforeEach, describe, expect, it } from "vite-plus/test";
import { writeDataset } from "../../scripts/lib/output";
import type { Dataset } from "../../scripts/lib/types";

let root: string;
let dir: URL;

beforeEach(async () => {
  root = await mkdtemp(join(tmpdir(), "isdn-api-"));
  dir = pathToFileURL(`${root}/`);
});

afterEach(async () => {
  await rm(root, { recursive: true, force: true });
});

const read = (base: URL, path: string): Promise<string> => readFile(new URL(path, base), "utf8");

const dataset = (...entries: [string, readonly unknown[]][]): Dataset => new Map(entries);

describe("writeDataset", () => {
  it("1要素1行のJSONで書き出し、meta.json を作る", async () => {
    const data = dataset([
      "index.json",
      [
        { isdn: 1, title: "A" },
        { isdn: 2, title: "B" },
      ],
    ]);

    expect(await writeDataset(data, 2, dir)).toBe(true);

    expect(await read(dir, "index.json")).toBe(
      '[\n  {"isdn":1,"title":"A"},\n  {"isdn":2,"title":"B"}\n]\n',
    );
    const meta = JSON.parse(await read(dir, "meta.json"));
    expect(meta).toEqual({
      generated_at: expect.any(String),
      total: 2,
      source_hash: expect.stringMatching(/^[0-9a-f]{64}$/),
    });
    expect(new Date(meta.generated_at).toISOString()).toBe(meta.generated_at);
  });

  it("サブディレクトリが無ければ作る", async () => {
    await writeDataset(dataset(["records/87.json", [{ isdn: 1 }]]), 1, dir);

    expect(await read(dir, "records/87.json")).toBe('[\n  {"isdn":1}\n]\n');
  });

  it("変更がなければ、何も書き込まない(meta.json も更新しない)", async () => {
    const data = dataset(["index.json", [{ isdn: 1 }]]);
    await writeDataset(data, 1, dir);
    await writeFile(new URL("meta.json", dir), "sentinel");

    expect(await writeDataset(data, 1, dir)).toBe(false);
    expect(await read(dir, "meta.json")).toBe("sentinel");
  });

  it("変更があれば、meta.json を更新する", async () => {
    await writeDataset(dataset(["index.json", [{ isdn: 1 }]]), 1, dir);
    const before = JSON.parse(await read(dir, "meta.json"));

    expect(await writeDataset(dataset(["index.json", [{ isdn: 1 }, { isdn: 2 }]]), 2, dir)).toBe(
      true,
    );

    const after = JSON.parse(await read(dir, "meta.json"));
    expect(after.total).toBe(2);
    expect(after.source_hash).not.toBe(before.source_hash);
  });

  it("source_hash は、ファイルの登録順に依存しない", async () => {
    const dirA = pathToFileURL(`${root}/a/`);
    const dirB = pathToFileURL(`${root}/b/`);

    await writeDataset(
      dataset(["index.json", [{ isdn: 1 }]], ["circles.json", [{ code: "x" }]]),
      1,
      dirA,
    );
    await writeDataset(
      dataset(["circles.json", [{ code: "x" }]], ["index.json", [{ isdn: 1 }]]),
      1,
      dirB,
    );

    const hash = async (base: URL): Promise<string> =>
      JSON.parse(await read(base, "meta.json")).source_hash;
    expect(await hash(dirA)).toBe(await hash(dirB));
  });
});
