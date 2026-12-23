/**
 * 試作のデプロイに使う秘密情報を.envから抜き出し、.secrets.jsonに書き出す
 *
 * cf deploy --secrets-file は、ファイル内のキーを宣言の有無にかかわらずすべて
 * アップロードする。.envを直接渡すと本番DBの認証情報も送られるため、必要な分に絞る
 */
import { readFileSync, writeFileSync } from "node:fs";
import { parseEnv } from "node:util";

const KEYS = [
  "DB_HOST",
  "DB_DEV_USERNAME",
  "DB_DEV_PASSWORD",
  "USERNAME",
  "PASSWORD",
  "API_KEY",
];
const OUTPUT = ".secrets.json";

const env = parseEnv(readFileSync(process.argv[2] ?? ".env", "utf8"));
const missing = KEYS.filter((key) => !env[key]);
if (missing.length !== 0) {
  console.error(`値がありません: ${missing.join(", ")}`);
  process.exit(1);
}

const secrets = Object.fromEntries(KEYS.map((key) => [key, env[key]]));
writeFileSync(OUTPUT, JSON.stringify(secrets), { mode: 0o600 });
console.log(`${OUTPUT} に書き出しました: ${KEYS.join(", ")}`);
