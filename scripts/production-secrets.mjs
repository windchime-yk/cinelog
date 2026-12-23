/**
 * 本番の初回デプロイに使う秘密情報を.envから抜き出し、.secrets.jsonに書き出す
 *
 * Workerがまだ無いときは、cf deploy --secrets-file で秘密情報を一緒に渡す必要がある。
 * .envを直接渡すと同名の環境変数で値が上書きされるため、JSONに書き出してから渡す
 */
import { readFileSync, writeFileSync } from "node:fs";
import { parseEnv } from "node:util";

const KEYS = [
  "DB_HOST",
  "DB_USERNAME",
  "DB_PASSWORD",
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
