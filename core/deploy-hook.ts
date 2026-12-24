/** 1件の呼び出しを打ち切るまでの時間（ミリ秒） */
const TIMEOUT_MS = 5_000;

/**
 * 改行かカンマで区切られた送信先を、URLの配列に分ける
 * @param urls 環境変数から取得した値
 */
const parseUrls = (urls: string | undefined): string[] =>
  urls?.split(/[\s,]+/).filter(Boolean) ?? [];

/**
 * 登録されているデプロイフックをすべて呼ぶ
 *
 * 失敗しても例外は投げず、ログに出すだけにする。URLは認証情報を兼ねるため、
 * ログには出さず、何番目の送信先かで示す
 * @param urls 送信先のURL。改行かカンマで区切る
 */
export const triggerDeployHooks = async (
  urls: string | undefined,
): Promise<void> => {
  await Promise.all(
    parseUrls(urls).map(async (url, index) => {
      const label = `デプロイフック（${index + 1}番目）の呼び出しに失敗しました`;

      try {
        const response = await fetch(url, {
          method: "POST",
          signal: AbortSignal.timeout(TIMEOUT_MS),
        });
        if (!response.ok) console.error(`${label}: ${response.status}`);
      } catch (error) {
        // メッセージにURLが含まれることがあるため、エラーの種類だけを出す
        console.error(
          `${label}: ${error instanceof Error ? error.name : "unknown"}`,
        );
      }
    }),
  );
};
