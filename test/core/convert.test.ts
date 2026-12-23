import { describe, expect, it } from "vitest";
import { Convert } from "~/core/convert.ts";

describe("文字列変換Class宣言テスト", () => {
  const convert = new Convert();

  describe("フォームから渡される特定の文字列をbooleanに変換", () => {
    it("onをbooleanに変換", () => {
      expect(convert.isFormToDatabase("on")).toBe(true);
    });
    it("offをbooleanに変換", () => {
      expect(convert.isFormToDatabase("off")).toBe(false);
    });
    it("nullをbooleanに変換", () => {
      expect(convert.isFormToDatabase("null")).toBe(false);
    });
  });

  describe("日時をそれぞれ入力して結合", () => {
    it("午前はゼロ埋めされる", () => {
      expect(convert.formatDatetime("2023-09-11", "03:00")).toBe(
        "2023-09-11 03:00:00",
      );
    });
    it("午後", () => {
      expect(convert.formatDatetime("2023-09-11", "15:00")).toBe(
        "2023-09-11 15:00:00",
      );
    });
    it("秒まで指定した場合はそのまま保持", () => {
      expect(convert.formatDatetime("2023-09-11", "15:00:30")).toBe(
        "2023-09-11 15:00:30",
      );
    });
    it("日付なし", () => {
      expect(() => convert.formatDatetime("", "15:00")).toThrow(RangeError);
    });
    it("日付null", () => {
      expect(() => convert.formatDatetime(null, "15:00")).toThrow(RangeError);
    });
    it("スラッシュ区切りの日付", () => {
      expect(() => convert.formatDatetime("2023/09/11", "15:00")).toThrow(
        RangeError,
      );
    });
    it("存在しない日付", () => {
      expect(() => convert.formatDatetime("2023-02-30", "15:00")).toThrow(
        RangeError,
      );
    });
    it("存在しない月", () => {
      expect(() => convert.formatDatetime("2023-13-01", "15:00")).toThrow(
        RangeError,
      );
    });
    it("時間なし", () => {
      expect(() => convert.formatDatetime("2023-09-11", "")).toThrow(
        RangeError,
      );
    });
    it("時間null", () => {
      expect(() => convert.formatDatetime("2023-09-11", null)).toThrow(
        RangeError,
      );
    });
    it("存在しない時刻", () => {
      expect(() => convert.formatDatetime("2023-09-11", "25:00")).toThrow(
        RangeError,
      );
    });
    it("ゼロ埋めされていない時刻", () => {
      expect(() => convert.formatDatetime("2023-09-11", "3:00")).toThrow(
        RangeError,
      );
    });
  });

  describe("日付に日数を加算", () => {
    it("翌日", () => {
      expect(convert.addDays("2023-09-11", 1)).toBe("2023-09-12");
    });
    it("月を跨ぐ", () => {
      expect(convert.addDays("2023-09-30", 1)).toBe("2023-10-01");
    });
    it("年を跨ぐ", () => {
      expect(convert.addDays("2023-12-31", 1)).toBe("2024-01-01");
    });
    it("閏年の2月", () => {
      expect(convert.addDays("2024-02-28", 1)).toBe("2024-02-29");
    });
    it("閏年ではない年の2月", () => {
      expect(convert.addDays("2023-02-28", 1)).toBe("2023-03-01");
    });
    it("加算しない", () => {
      expect(convert.addDays("2023-09-11", 0)).toBe("2023-09-11");
    });
    it("不正な日付", () => {
      expect(() => convert.addDays("2023/09/11", 1)).toThrow(RangeError);
    });
  });

  describe("日を跨いだ鑑賞かどうかを判定", () => {
    it("同日の鑑賞", () => {
      expect(convert.isCrossDay("19:00", "21:30")).toBe(false);
    });
    it("日を跨ぐ鑑賞", () => {
      expect(convert.isCrossDay("23:30", "01:45")).toBe(true);
    });
    it("開始と終了が同時刻なら日を跨がない", () => {
      expect(convert.isCrossDay("21:00", "21:00")).toBe(false);
    });
    it("秒の有無が異なる同時刻", () => {
      expect(convert.isCrossDay("21:00", "21:00:00")).toBe(false);
    });
    it("時刻不明レコードの00:00→00:00", () => {
      expect(convert.isCrossDay("00:00", "00:00")).toBe(false);
    });
    it("0時開始で日を跨がない", () => {
      expect(convert.isCrossDay("00:00", "23:59")).toBe(false);
    });
    it("不正な時間", () => {
      expect(() => convert.isCrossDay("19:00", "25:00")).toThrow(RangeError);
    });
  });
});
