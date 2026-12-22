import { describe, expect, it } from "vitest";
import { validateMasterName, validateMovieForm } from "~/core/validate.ts";

/** 検証用のULID。実在する値である必要はないが形式は正しいもの */
const THEATER_ID = "01KZRWVJ3F0J3Y8ER5YDT45CGY";
const FORMAT_ID = "01KZRWZDYKPJNZFNNJ8WSJWHYB";
const COMPANION_TYPE_ID = "01KZRX1P8QW4V7T2N5J3H6D9F0";

/**
 * 検証を通る鑑賞作品フォームの入力値を生成する
 * @param overrides 上書きする項目
 */
const buildBody = (overrides: Record<string, string> = {}): URLSearchParams =>
  new URLSearchParams({
    title: "君の名は。",
    theater_id: THEATER_ID,
    view_date: "2023-09-11",
    view_start_time: "19:00",
    view_end_time: "21:30",
    format_id: FORMAT_ID,
    companion_type_id: COMPANION_TYPE_ID,
    accompanier: "2",
    rating: "4",
    comment: "面白かった",
    ...overrides,
  });

describe("鑑賞作品フォームの検証テスト", () => {
  describe("正常系", () => {
    it("すべて入力されている", () => {
      expect(validateMovieForm(buildBody())).toBe(null);
    });
    it("任意項目が空文字", () => {
      expect(
        validateMovieForm(
          buildBody({
            format_id: "",
            companion_type_id: "",
            accompanier: "",
            rating: "",
            comment: "",
          }),
        ),
      ).toBe(null);
    });
    it("同伴者数が0", () => {
      expect(validateMovieForm(buildBody({ accompanier: "0" }))).toBe(null);
    });
    it("秒まで指定した時間", () => {
      expect(
        validateMovieForm(buildBody({ view_start_time: "19:00:30" })),
      ).toBe(null);
    });
  });

  describe("タイトル", () => {
    it("未入力", () => {
      expect(validateMovieForm(buildBody({ title: "" }))).toBe("invalid-title");
    });
    it("246文字は通る", () => {
      expect(validateMovieForm(buildBody({ title: "あ".repeat(246) }))).toBe(
        null,
      );
    });
    it("247文字は弾く", () => {
      expect(validateMovieForm(buildBody({ title: "あ".repeat(247) }))).toBe(
        "invalid-title",
      );
    });
  });

  describe("映画館（ULID）", () => {
    it("未選択", () => {
      expect(validateMovieForm(buildBody({ theater_id: "" }))).toBe(
        "invalid-theater",
      );
    });
    it("移行前の連番idは弾く", () => {
      expect(validateMovieForm(buildBody({ theater_id: "1" }))).toBe(
        "invalid-theater",
      );
    });
    it("ULIDではない文字列", () => {
      expect(validateMovieForm(buildBody({ theater_id: "none" }))).toBe(
        "invalid-theater",
      );
    });
    it("25文字は弾く", () => {
      expect(
        validateMovieForm(buildBody({ theater_id: THEATER_ID.slice(0, 25) })),
      ).toBe("invalid-theater");
    });
    it("27文字は弾く", () => {
      expect(
        validateMovieForm(buildBody({ theater_id: `${THEATER_ID}0` })),
      ).toBe("invalid-theater");
    });
    describe("Crockford Base32で使わない文字は弾く", () => {
      // I・L・O・Uは可読性のためULIDの文字集合から除かれている
      for (const char of ["I", "L", "O", "U"]) {
        it(char, () => {
          expect(
            validateMovieForm(
              buildBody({ theater_id: THEATER_ID.slice(0, 25) + char }),
            ),
          ).toBe("invalid-theater");
        });
      }
    });
    it("小文字は弾く", () => {
      expect(
        validateMovieForm(buildBody({ theater_id: THEATER_ID.toLowerCase() })),
      ).toBe("invalid-theater");
    });
  });

  describe("日時", () => {
    it("鑑賞日が未入力", () => {
      expect(validateMovieForm(buildBody({ view_date: "" }))).toBe(
        "invalid-datetime",
      );
    });
    it("鑑賞日の形式が不正", () => {
      expect(validateMovieForm(buildBody({ view_date: "2023/09/11" }))).toBe(
        "invalid-datetime",
      );
    });
    it("上映開始時間が未入力", () => {
      expect(validateMovieForm(buildBody({ view_start_time: "" }))).toBe(
        "invalid-datetime",
      );
    });
    it("上映終了時間の形式が不正", () => {
      expect(validateMovieForm(buildBody({ view_end_time: "25:00" }))).toBe(
        "invalid-datetime",
      );
    });
  });

  describe("鑑賞形式・同伴者分類（任意のULID）", () => {
    it("鑑賞形式がULIDではない", () => {
      expect(validateMovieForm(buildBody({ format_id: "imax" }))).toBe(
        "invalid-format",
      );
    });
    it("鑑賞形式が移行前の連番id", () => {
      expect(validateMovieForm(buildBody({ format_id: "2" }))).toBe(
        "invalid-format",
      );
    });
    it("同伴者分類がULIDではない", () => {
      expect(validateMovieForm(buildBody({ companion_type_id: "3" }))).toBe(
        "invalid-companion-type",
      );
    });
  });

  describe("同伴者数", () => {
    it("負の数", () => {
      expect(validateMovieForm(buildBody({ accompanier: "-1" }))).toBe(
        "invalid-accompanier",
      );
    });
    it("数値ではない", () => {
      expect(validateMovieForm(buildBody({ accompanier: "abc" }))).toBe(
        "invalid-accompanier",
      );
    });
    it("小数", () => {
      expect(validateMovieForm(buildBody({ accompanier: "1.5" }))).toBe(
        "invalid-accompanier",
      );
    });
  });

  describe("評価", () => {
    it("下限未満", () => {
      expect(validateMovieForm(buildBody({ rating: "0" }))).toBe(
        "invalid-rating",
      );
    });
    it("上限超過", () => {
      expect(validateMovieForm(buildBody({ rating: "6" }))).toBe(
        "invalid-rating",
      );
    });
    it("下限と上限は通る", () => {
      expect(validateMovieForm(buildBody({ rating: "1" }))).toBe(null);
      expect(validateMovieForm(buildBody({ rating: "5" }))).toBe(null);
    });
  });
});

describe("マスタデータ名称の検証テスト", () => {
  it("正常な名称", () => {
    expect(validateMasterName("IMAXレーザー")).toBe(null);
  });
  it("未入力", () => {
    expect(validateMasterName("")).toBe("invalid-name");
  });
  it("null", () => {
    expect(validateMasterName(null)).toBe("invalid-name");
  });
  it("246文字は通る", () => {
    expect(validateMasterName("あ".repeat(246))).toBe(null);
  });
  it("247文字は弾く", () => {
    expect(validateMasterName("あ".repeat(247))).toBe("invalid-name");
  });
});
