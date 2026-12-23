import { readFile } from "node:fs/promises";
import { styleText } from "node:util";
import { connect } from "@tidbcloud/serverless";
import { confirm, fail } from "./lib/cli.ts";
import { isReadOnlyStatement, splitStatements } from "./lib/sql.ts";

/**
 * SQLファイルの適用と単発クエリの実行をTiDBに対して行う。
 *
 * TiDBのDDLはトランザクションにならないため、途中で失敗すると
 * それより前の文は適用済みのまま残る。どこまで進んだかを必ず出力する。
 *
 * 適用済みかどうかの管理はしない。実DBには__drizzle_migrationsテーブルが無く、
 * 0000は手作業で適用済みのため、自動判定すると0000を再実行してしまう。
 * 実行するファイルは引数で明示する。
 *
 * drizzle-ormのmigrate()は意図的に導入していない。理由は2つ。
 *
 * 1. 上記のとおり__drizzle_migrationsテーブルが無いため、初回実行時に
 *    drizzle/meta/_journal.jsonの0000〜0003をすべて未適用と判断して流し直し、
 *    CREATE TABLE tbl_movieinfoで失敗する。
 * 2. 0002_master_id_to_ulid.sqlのように手書き調整が必須のマイグレーションがある。
 *    実DBのマスタIDはint(10) unsignedだがschema.tsはserialを宣言しており、
 *    外部キーの型を一致させるためDDLを実DB側に合わせている。自動生成された
 *    SQLをそのまま流す運用とは相性が悪い。
 *
 * 将来migrate()を導入する場合は、先に__drizzle_migrationsテーブルを作り、
 * 0000〜0003を適用済みとして投入してから切り替えること。
 *
 * 使い方:
 *   # SQLファイルを適用する
 *   pnpm db:dev drizzle/0002_master_id_to_ulid.sql
 *   pnpm db:dev db/sql/seed_format.sql
 *
 *   # 実行せず中身だけ確認する
 *   pnpm db:dev drizzle/0002_master_id_to_ulid.sql --dry-run
 *
 *   # 単発クエリを実行する（確認用）
 *   pnpm db:dev --query "SELECT COUNT(*) AS c FROM tbl_format"
 *
 *   # 確認プロンプトを省略する
 *   pnpm db:main db/sql/seed_format.sql --yes
 */

const DATABASE_BRANCH = process.env.DATABASE_BRANCH as
  | "main"
  | "develop"
  | undefined;

/**
 * クエリ結果を表形式で出力する
 * @param rows 実行結果
 */
const printRows = (rows: unknown) => {
  if (!Array.isArray(rows)) {
    console.log(rows);
    return;
  }
  if (rows.length === 0) {
    console.log("(0 行)");
    return;
  }
  console.table(rows);
  console.log(`(${rows.length} 行)`);
};

const args = process.argv.slice(2);
const flags = args.filter((arg) => arg.startsWith("--"));
const isDryRun = flags.includes("--dry-run");
const skipsConfirm = flags.includes("--yes");

const queryIndex = args.indexOf("--query");
const query = queryIndex !== -1 ? args[queryIndex + 1] : undefined;
// --queryの値はフラグの引数なので、ファイルパスの候補から除く
const queryValueIndex = queryIndex === -1 ? -1 : queryIndex + 1;
const positional = args.filter(
  (arg, i) => !arg.startsWith("--") && i !== queryValueIndex,
);

if (!DATABASE_BRANCH) {
  fail("DATABASE_BRANCH が未指定です。pnpm db:dev / db:main を使ってください");
}
if (queryIndex !== -1 && !query) {
  fail("--query の後にSQLを指定してください");
}
if (!query && positional.length !== 1) {
  fail(
    "適用するSQLファイルを1つ指定してください（例: drizzle/0002_master_id_to_ulid.sql）\n" +
      '単発クエリの場合は --query "SELECT ..." を使ってください',
  );
}

const statements = query
  ? [query]
  : splitStatements(await readFile(positional[0], "utf8"));

console.log(`ブランチ : ${DATABASE_BRANCH}`);
console.log(
  `対象     : ${
    query ? "単発クエリ" : positional[0]
  }（${statements.length}文）`,
);

if (isDryRun) {
  statements.forEach((statement, index) => {
    console.log(`\n--- ${index + 1}/${statements.length} ---\n${statement}`);
  });
  console.log("\n--dry-run のため実行していません");
  process.exit(0);
}

const username =
  DATABASE_BRANCH === "main"
    ? process.env.DB_USERNAME
    : process.env.DB_DEV_USERNAME;
const password =
  DATABASE_BRANCH === "main"
    ? process.env.DB_PASSWORD
    : process.env.DB_DEV_PASSWORD;

if (!username || !password) {
  fail(`${DATABASE_BRANCH} の接続情報が .env に設定されていません`);
}

const connection = connect({
  host: process.env.DB_HOST,
  username,
  password,
  database: "cinelog",
});

// ホストは共通でユーザー名だけでブランチが決まる構成のため、接続先を必ず表示する
const [identity] = (await connection.execute(
  "SELECT DATABASE() AS db, CURRENT_USER() AS user",
)) as Array<{ db: string; user: string }>;
console.log(`接続先   : ${identity.user} @ ${identity.db}`);

const isReadOnly = statements.every(isReadOnlyStatement);
if (!isReadOnly && !skipsConfirm) {
  const accepted = await confirm(
    `\n上記に ${statements.length} 文を適用します。続けますか？ (yes/no)`,
  );
  if (!accepted) {
    console.log("中止しました");
    process.exit(0);
  }
}

let applied = 0;
try {
  for (const [index, statement] of statements.entries()) {
    const label = `${index + 1}/${statements.length}`;
    if (!isReadOnly) {
      console.log(`[${label}] ${statement.split("\n")[0].slice(0, 80)}`);
    }
    const result = await connection.execute(statement);
    if (isReadOnlyStatement(statement)) printRows(result);
    applied++;
  }
} catch (error) {
  console.error(
    styleText("red", `\n${applied + 1}文目で失敗しました`, {
      stream: process.stderr,
    }),
  );
  console.error(error);
  if (!isReadOnly) {
    console.error(
      styleText(
        "yellow",
        `\n1〜${applied}文目は適用済みのまま残っています。` +
          `TiDBのDDLはロールバックされないため、やり直す場合は手動で戻してください`,
        { stream: process.stderr },
      ),
    );
  }
  process.exit(1);
}

if (!isReadOnly) {
  console.log(styleText("green", `\n${applied}文すべて適用しました`));
}
