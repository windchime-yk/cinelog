import { describe, expect, it, vi } from "vitest";
import {
  createSessionToken,
  isLoggedIn,
  isValidSessionToken,
  setSessionCookie,
} from "~/core/session.ts";

const USERNAME = "test01";
const PASSWORD = "testtest";

/** 環境変数を設定した状態でテスト本体を動かす */
const withAccount = async (fn: () => void | Promise<void>): Promise<void> => {
  vi.stubEnv("USERNAME", USERNAME);
  vi.stubEnv("PASSWORD", PASSWORD);

  try {
    await fn();
  } finally {
    vi.unstubAllEnvs();
  }
};

describe("セッショントークンの検証", () => {
  it("発行直後のトークンは有効", async () => {
    await withAccount(() => {
      expect(isValidSessionToken(createSessionToken())).toBe(true);
    });
  });

  it("有効期限を過ぎたトークンは無効", async () => {
    await withAccount(() => {
      const token = createSessionToken();
      // 有効期間（30日）より先の時刻で検証する
      const future = Date.now() + 1000 * 60 * 60 * 24 * 31;
      expect(isValidSessionToken(token, future)).toBe(false);
    });
  });

  it("署名を改竄したトークンは無効", async () => {
    await withAccount(() => {
      const [expiresAt] = createSessionToken().split(".");
      const forged = `${expiresAt}.aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa`;
      expect(isValidSessionToken(forged)).toBe(false);
    });
  });

  it("署名の長さが異なるトークンは無効", async () => {
    await withAccount(() => {
      const [expiresAt] = createSessionToken().split(".");
      expect(isValidSessionToken(`${expiresAt}.abc`)).toBe(false);
    });
  });

  it("有効期限だけ引き伸ばしたトークンは無効", async () => {
    await withAccount(() => {
      const [expiresAt, signature] = createSessionToken().split(".");
      const extended = `${Number(expiresAt) + 60 * 60}.${signature}`;
      expect(isValidSessionToken(extended)).toBe(false);
    });
  });

  it("パスワードを変更すると発行済みトークンは無効", async () => {
    await withAccount(() => {
      const token = createSessionToken();
      vi.stubEnv("PASSWORD", "newpassword");
      expect(isValidSessionToken(token)).toBe(false);
    });
  });

  it("Cookieがない場合は無効", async () => {
    await withAccount(() => {
      expect(isValidSessionToken(undefined)).toBe(false);
    });
  });

  it("形式が不正な文字列は無効", async () => {
    await withAccount(() => {
      for (const token of ["", ".", "abc", "abc.def", "1.2.3"]) {
        expect(isValidSessionToken(token)).toBe(false);
      }
    });
  });
});

describe("セッションCookieの発行", () => {
  it("Cookie属性が付与される", async () => {
    await withAccount(() => {
      vi.stubEnv("DEVELOP", "");
      const set = vi.fn();
      setSessionCookie({ set });

      expect(set).toHaveBeenCalledExactlyOnceWith(
        "session",
        expect.any(String),
        {
          path: "/",
          httpOnly: true,
          secure: true,
          sameSite: "lax",
          maxAge: 2592000,
        },
      );
    });
  });

  it("ローカル開発ではSecureを付けない", async () => {
    await withAccount(() => {
      vi.stubEnv("DEVELOP", "true");
      const set = vi.fn();
      setSessionCookie({ set });

      expect(set.mock.lastCall?.[2]).toMatchObject({ secure: false });
    });
  });

  it("有効なトークンを載せ、パスワードは載せない", async () => {
    await withAccount(() => {
      const set = vi.fn();
      setSessionCookie({ set });
      const token = set.mock.lastCall?.[1];

      expect(isValidSessionToken(token)).toBe(true);
      expect(token).not.toContain(PASSWORD);
    });
  });
});

describe("リクエストのログイン判定", () => {
  /** 指定したCookieだけを持つリクエストを再現する */
  const cookiesOf = (
    values: Record<string, string>,
  ): Parameters<typeof isLoggedIn>[0] => ({
    get: (key) =>
      key in values
        ? {
            value: values[key],
            json: () => JSON.parse(values[key]),
            number: () => Number(values[key]),
            boolean: () => values[key] === "true",
          }
        : undefined,
  });

  it("有効なセッションCookieがあればログイン済み", async () => {
    await withAccount(() => {
      expect(isLoggedIn(cookiesOf({ session: createSessionToken() }))).toBe(
        true,
      );
    });
  });

  it("平文Cookieだけではログイン済みにならない", async () => {
    await withAccount(() => {
      const cookies = cookiesOf({ username: USERNAME, password: PASSWORD });
      expect(isLoggedIn(cookies)).toBe(false);
    });
  });

  it("Cookieがなければ未ログイン", () => {
    expect(isLoggedIn(cookiesOf({}))).toBe(false);
  });
});
