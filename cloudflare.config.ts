import { bindings, defineConfig } from "cf/config";

/** 本番と開発の両方で使う環境変数 */
const commonEnv = {
  DB_HOST: bindings.secret(),
  USERNAME: bindings.secret(),
  PASSWORD: bindings.secret(),
  API_KEY: bindings.secret(),
};

/**
 * 接続先のDBはmodeで決まる。astro devはdevelopment、astro buildとcf deployは
 * productionになる
 *
 * 使わない側のDBの認証情報は宣言しない。宣言していない値はWorkerに渡らないため、
 * ローカルの開発サーバーから本番用DBにつながることはない
 */
export default defineConfig(({ mode }) => {
  if (mode === "development") {
    return {
      worker: {
        // 誤ってデプロイしても本番を上書きしないよう、名前を分ける
        name: "cinelog-dev",
        compatibilityDate: "2026-12-01",
        env: {
          ...commonEnv,
          DEVELOP: bindings.text("true"),
          DB_DEV_USERNAME: bindings.secret(),
          DB_DEV_PASSWORD: bindings.secret(),
        },
      },
    };
  }

  return {
    worker: {
      name: "cinelog",
      compatibilityDate: "2026-12-01",
      domains: ["cinelog.whyk.dev"],
      // 公開するURLを独自ドメインだけにする
      workersDev: false,
      previewUrls: false,
      env: {
        ...commonEnv,
        DB_USERNAME: bindings.secret(),
        DB_PASSWORD: bindings.secret(),
      },
    },
  };
});
