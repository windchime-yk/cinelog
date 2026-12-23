import { createInterface } from "node:readline/promises";
import { styleText } from "node:util";

/**
 * エラーメッセージを赤字で出して終了する
 * @param message 表示する内容
 */
export const fail = (message: string): never => {
  console.error(styleText("red", message, { stream: process.stderr }));
  process.exit(1);
};

/**
 * 確認プロンプトを出し、yesと入力されたときだけtrueを返す。
 *
 * 端末につながっていない場合や、Ctrl+C / Ctrl+Dで入力をやめた場合は、
 * DBを書き換えずに済むようfalseとして扱う
 * @param message 表示する内容
 */
export const confirm = async (message: string): Promise<boolean> => {
  if (!process.stdin.isTTY) return false;

  const readline = createInterface({
    input: process.stdin,
    output: process.stdout,
  });
  // questionは入力をやめると解決されないままになるため、closeも待つ
  const closed = new Promise<null>((resolve) => {
    readline.once("close", () => resolve(null));
  });
  const answer = await Promise.race([
    readline.question(`${message} `).catch(() => null),
    closed,
  ]);
  readline.close();
  return answer === "yes";
};
