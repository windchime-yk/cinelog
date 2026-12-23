/** 参照のみのクエリか（確認プロンプトを省略してよいか）を判定する */
const READ_ONLY_PATTERN = /^\s*(SELECT|SHOW|DESC|DESCRIBE|EXPLAIN)\b/i;

/**
 * 参照のみのクエリかを判定する。
 *
 * 文の前に説明コメントが付いていても本体で判定できるよう、先頭のコメント行を
 * 落としてから照合する
 * @param statement SQLの1文
 */
export const isReadOnlyStatement = (statement: string): boolean => {
  const body = statement
    .split("\n")
    .filter((line) => !line.trim().startsWith("--"))
    .join("\n");
  return READ_ONLY_PATTERN.test(body);
};

/**
 * SQLをステートメント単位に分割する。
 *
 * drizzleの `--> statement-breakpoint` を除いたうえで、行末のセミコロンを
 * 区切りとして扱う。文字列リテラル中にセミコロンを含むSQLは想定していない。
 * @param sql SQL全文
 */
export const splitStatements = (sql: string): string[] => {
  const statements: string[] = [];
  let buffer: string[] = [];

  const flush = () => {
    const statement = buffer.join("\n").trim();
    buffer = [];
    // コメントと空行だけのかたまりは実行しない
    const hasCode = statement.split("\n").some((line) => {
      const trimmed = line.trim();
      return trimmed !== "" && !trimmed.startsWith("--");
    });
    if (hasCode) statements.push(statement.replace(/;\s*$/, ""));
  };

  for (const line of sql.split("\n")) {
    if (line.trim().startsWith("-->")) continue;
    buffer.push(line);
    if (/;\s*$/.test(line)) flush();
  }
  flush();

  return statements;
};
