import { describe, expect, it } from "vitest";
import { getApiCode, getUrlParams, redirectResponse } from "~/core/api.ts";
import { STATUS_CODE } from "~/core/http.ts";

describe("APIコードの生成", () => {
  it("省略した項目は既定値になる", () => {
    expect(getApiCode({ method: "GET" })).toBe("common-get-200");
  });

  it("API名とステータスを反映する", () => {
    expect(
      getApiCode({
        api: "movie",
        method: "GET",
        status: STATUS_CODE.Unauthorized,
      }),
    ).toBe("movie-get-401");
  });
});

describe("リダイレクト", () => {
  it("302で指定したパスに移動させる", () => {
    const response = redirectResponse("/login");
    expect(response.status).toBe(302);
    expect(response.headers.get("location")).toBe("/login");
  });
});

describe("フォームの読み取り", () => {
  it("URLエンコードされた値を取り出す", async () => {
    const req = new Request("http://localhost/search", {
      method: "POST",
      body: new URLSearchParams({ search: "君の名は。" }),
    });
    expect((await getUrlParams(req)).get("search")).toBe("君の名は。");
  });
});
