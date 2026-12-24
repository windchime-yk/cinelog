import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { triggerDeployHooks } from "~/core/deploy-hook.ts";

describe("デプロイフックの呼び出し", () => {
  const FIRST = "https://example.com/hooks/first";
  const SECOND = "https://example.com/hooks/second";
  const fetchMock = vi.fn<typeof fetch>();
  const errorMock = vi.fn<typeof console.error>();

  const calledUrls = () => fetchMock.mock.calls.map(([url]) => url);

  beforeEach(() => {
    fetchMock.mockImplementation(async () => new Response(null));
    vi.stubGlobal("fetch", fetchMock);
    vi.spyOn(console, "error").mockImplementation(errorMock);
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    fetchMock.mockReset();
    errorMock.mockReset();
  });

  it.each([
    ["未設定", undefined],
    ["空文字", ""],
    ["区切り文字だけ", " ,\n"],
  ])("%sなら呼ばない", async (_, urls) => {
    await triggerDeployHooks(urls);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it.each([
    ["1件", FIRST, [FIRST]],
    ["改行区切り", `${FIRST}\n${SECOND}\n`, [FIRST, SECOND]],
    ["CRLF区切り", `${FIRST}\r\n${SECOND}`, [FIRST, SECOND]],
    ["カンマ区切り", `${FIRST}, ${SECOND}`, [FIRST, SECOND]],
  ])("%sの送信先をすべて呼ぶ", async (_, urls, expected) => {
    await triggerDeployHooks(urls);
    expect(calledUrls()).toEqual(expected);
    expect(errorMock).not.toHaveBeenCalled();
  });

  it("タイムアウト付きのPOSTで呼ぶ", async () => {
    await triggerDeployHooks(FIRST);
    expect(fetchMock).toHaveBeenCalledWith(FIRST, {
      method: "POST",
      signal: expect.any(AbortSignal),
    });
  });

  it.each([
    [
      "通信の失敗",
      async () => Promise.reject(new TypeError(`failed: ${FIRST}`)),
      "TypeError",
    ],
    [
      "Error以外の例外",
      async () => Promise.reject(`failed: ${FIRST}`),
      "unknown",
    ],
    [
      "エラーのステータス",
      async () => new Response(null, { status: 500 }),
      "500",
    ],
  ])(
    "%sがあっても残りを呼び、URLをログに出さない",
    async (_, failure, reason) => {
      fetchMock.mockImplementationOnce(failure);

      await expect(
        triggerDeployHooks(`${FIRST}\n${SECOND}`),
      ).resolves.toBeUndefined();

      expect(calledUrls()).toEqual([FIRST, SECOND]);
      expect(errorMock.mock.calls).toEqual([
        [`デプロイフック（1番目）の呼び出しに失敗しました: ${reason}`],
      ]);
    },
  );
});
