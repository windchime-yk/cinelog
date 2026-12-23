import { spawnSync } from "node:child_process";
import { fail } from "./lib/cli.ts";

const DATABASE_BRANCH = process.env.DATABASE_BRANCH as
  | "main"
  | "develop"
  | undefined;
const datetimeFormatter = new Intl.DateTimeFormat("ja-JP", {
  year: "2-digit",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  timeZone: "Asia/Tokyo",
});
const currentDatetime = datetimeFormatter.format(new Date()).replace(/\D/g, "");
const username =
  DATABASE_BRANCH === "main"
    ? process.env.DB_USERNAME
    : process.env.DB_DEV_USERNAME;
const password =
  DATABASE_BRANCH === "main"
    ? process.env.DB_PASSWORD
    : process.env.DB_DEV_PASSWORD;

// tiup dumpling -u <ユーザー名> -P 4000 -h <TiDB Serverlessのエンドポイント> --filetype sql -t 8 -o /tmp/test -r 200000 -F 4MiB -p <パスワード>
// https://dev.classmethod.jp/articles/export-tidb-data-with-dumpling/
const { error, status } = spawnSync(
  "tiup",
  [
    "dumpling",
    "-u",
    `${username}`,
    "-P",
    "4000",
    "-h",
    `${process.env.DB_HOST}`,
    "-B",
    "cinelog",
    "--filetype",
    "sql",
    "-t",
    "8",
    "-o",
    `db/sql/dump_${DATABASE_BRANCH}_${currentDatetime}`,
    "-p",
    `${password}`,
  ],
  { stdio: "inherit" },
);

// errorには引数のパスワードも含まれるため、messageだけを出す
if (error) fail(`tiupを起動できませんでした: ${error.message}`);
if (status !== 0) fail("dumpに失敗しました");
