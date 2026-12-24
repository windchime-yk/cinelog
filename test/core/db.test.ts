import type * as Serverless from "@tidbcloud/serverless";
import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  getApiMovies,
  getCardData,
  getMasterData,
  searchCardData,
} from "~/core/db.ts";

const fetchMock = vi.hoisted(() => vi.fn<typeof fetch>());

// 1つの接続でクエリが重なるとエラーにする、ドライバの未リリースの変更を再現する
// https://github.com/tidbcloud/serverless-js/pull/92
vi.mock("@tidbcloud/serverless", async (importOriginal) => {
  const original = await importOriginal<typeof Serverless>();
  return {
    ...original,
    connect: (config: Serverless.Config) => {
      let inFlight = false;
      const exclusiveFetch: typeof fetch = async (...args) => {
        if (inFlight) {
          throw new Error(
            "An operation is already in progress on this connection",
          );
        }
        inFlight = true;
        try {
          return await fetchMock(...args);
        } finally {
          inFlight = false;
        }
      };
      return original.connect({ ...config, fetch: exclusiveFetch });
    },
  };
});

/** TiDBのHTTP APIのレスポンスを組み立てる */
const createResponse = (rows: string[][]) =>
  Response.json(
    {
      types: rows[0].map((_, i) => ({ name: `c${i}`, type: "VARCHAR" })),
      rows,
    },
    { headers: { "TiDB-Session": "session" } },
  );

describe("クエリの重なり", () => {
  beforeEach(() => {
    fetchMock.mockReset();
  });

  it("マスタデータを並列に取得できる", async () => {
    fetchMock.mockImplementation(async (_, init) => {
      const body = init?.body as string;
      const table = body.match(/from `(\w+)`/)?.[1] ?? "";
      return createResponse([["id", table]]);
    });

    await expect(getMasterData()).resolves.toEqual({
      theaters: [{ id: "id", name: "tbl_theater" }],
      formats: [{ id: "id", name: "tbl_format" }],
      companionTypes: [{ id: "id", name: "tbl_companion_type" }],
    });
  });

  it("同時アクセスでクエリが重なっても取得できる", async () => {
    fetchMock.mockImplementation(async () =>
      createResponse([["タイトル", "2026/01/01", "120", "1", "0", "IMAX"]]),
    );

    const results = await Promise.all([
      getCardData(),
      getCardData(10),
      searchCardData("タイトル"),
      getApiMovies(false),
      getApiMovies(true),
    ]);

    expect(results.map((movies) => movies.length)).toEqual([1, 1, 1, 1, 1]);
    expect(fetchMock).toHaveBeenCalledTimes(5);
  });
});
