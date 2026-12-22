import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { elapsedTime, isInvalidAccount } from "~/core/util.ts";

describe("アカウントが不正かどうか", () => {
  const VALID_USERNAME = "test01";
  const VALID_PASSWORD = "testtest";
  const INVALID_WORD = "test";

  beforeEach(() => {
    vi.stubEnv("USERNAME", VALID_USERNAME);
    vi.stubEnv("PASSWORD", VALID_PASSWORD);
  });
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("不正", () => {
    expect(isInvalidAccount(INVALID_WORD, INVALID_WORD)).toBe(true);
  });
  it("USERNAME: 不正なし、PASSWORD: 不正", () => {
    expect(isInvalidAccount(VALID_USERNAME, INVALID_WORD)).toBe(true);
  });
  it("USERNAME: 不正、PASSWORD: 不正なし", () => {
    expect(isInvalidAccount(INVALID_WORD, VALID_PASSWORD)).toBe(true);
  });
  it("不正なし", () => {
    expect(isInvalidAccount(VALID_USERNAME, VALID_PASSWORD)).toBe(false);
  });
});

describe("経過時間の表記", () => {
  it("経過時間が0", () => {
    expect(elapsedTime(0)).toBe("不明");
  });
  it("経過時間が0以外", () => {
    expect(elapsedTime(180)).toBe("180分");
  });
});
