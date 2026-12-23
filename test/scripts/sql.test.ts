import { readFileSync } from "node:fs";
import { describe, expect, test } from "vitest";
import { isReadOnlyStatement, splitStatements } from "~/scripts/lib/sql.ts";

describe("isReadOnlyStatement", () => {
  test.each([
    "SELECT * FROM tbl_format",
    "  show tables",
    "DESC tbl_format",
    "EXPLAIN SELECT 1",
    "-- 件数を確認する\nSELECT COUNT(*) FROM tbl_format",
  ])("参照のみと判定する: %s", (statement) => {
    expect(isReadOnlyStatement(statement)).toBe(true);
  });

  test.each([
    "INSERT INTO tbl_format VALUES (1)",
    "DELETE FROM tbl_format",
    "DROP TABLE tbl_format",
    "-- SELECT ではない\nUPDATE tbl_format SET name = 'a'",
    "SELECTED",
    "",
  ])("更新を含みうると判定する: %s", (statement) => {
    expect(isReadOnlyStatement(statement)).toBe(false);
  });
});

describe("splitStatements", () => {
  test("行末のセミコロンで分割し、セミコロンは取り除く", () => {
    expect(splitStatements("SELECT 1;\nSELECT\n  2;\n")).toEqual([
      "SELECT 1",
      "SELECT\n  2",
    ]);
  });

  test("末尾にセミコロンが無い文も拾う", () => {
    expect(splitStatements("SELECT 1;\nSELECT 2")).toEqual([
      "SELECT 1",
      "SELECT 2",
    ]);
  });

  test("statement-breakpointの行は取り除く", () => {
    expect(
      splitStatements("SELECT 1;\n--> statement-breakpoint\nSELECT 2;"),
    ).toEqual(["SELECT 1", "SELECT 2"]);
  });

  test("コメントと空行だけのかたまりは含めない", () => {
    expect(splitStatements("SELECT 1;\n\n-- おわり\n")).toEqual(["SELECT 1"]);
    expect(splitStatements("")).toEqual([]);
  });

  test("文の前のコメントは文と一緒に残す", () => {
    expect(splitStatements("-- 説明\nSELECT 1;")).toEqual([
      "-- 説明\nSELECT 1",
    ]);
  });

  test("既存のマイグレーションを分割しても区切りが残らない", () => {
    const sql = readFileSync("drizzle/0002_master_id_to_ulid.sql", "utf8");
    const statements = splitStatements(sql);
    expect(statements.length).toBeGreaterThan(1);
    for (const statement of statements) {
      expect(statement).not.toMatch(/;\s*$/);
      expect(statement).not.toContain("statement-breakpoint");
    }
  });
});
