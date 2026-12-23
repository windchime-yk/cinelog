import { describe, expect, it } from "vitest";
import { getDashboardErrorMessage } from "~/core/message.ts";

describe("ダッシュボードのエラーメッセージ取得テスト", () => {
  describe("既知のエラーコード", () => {
    it("cross-day-mismatch", () => {
      expect(getDashboardErrorMessage("cross-day-mismatch")).toBe(
        "「日を跨ぐ」のチェックと上映終了時間が一致していません。入力内容を確認してください",
      );
    });
    it("invalid-rating", () => {
      expect(getDashboardErrorMessage("invalid-rating")).toBe(
        "評価は1〜5の整数で入力してください",
      );
    });
    it("duplicate-name", () => {
      expect(getDashboardErrorMessage("duplicate-name")).toBe(
        "同じ名称がすでに登録されています",
      );
    });
  });

  describe("未知のエラーコードはnull", () => {
    it("登録されていない文字列", () => {
      expect(getDashboardErrorMessage("unknown")).toBe(null);
    });
    it("任意の文言を渡されても表示しない", () => {
      expect(getDashboardErrorMessage("パスワードを再入力してください")).toBe(
        null,
      );
    });
    it("null", () => {
      expect(getDashboardErrorMessage(null)).toBe(null);
    });
    it("空文字", () => {
      expect(getDashboardErrorMessage("")).toBe(null);
    });
  });
});
