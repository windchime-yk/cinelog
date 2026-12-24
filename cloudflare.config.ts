import { bindings, defineConfig } from "cf/config";

/** 本番と開発の両方で使う環境変数 */
const commonEnv = {
  DB_HOST: bindings.secret(),
  USERNAME: bindings.secret(),
  PASSWORD: bindings.secret(),
  API_KEY: bindings.secret(),
};

/** 開発用DBにつなぐ環境で使う環境変数 */
const developmentEnv = {
  ...commonEnv,
  DEVELOP: bindings.text("true"),
  DB_DEV_USERNAME: bindings.secret(),
  DB_DEV_PASSWORD: bindings.secret(),
};

/**
 * 接続先のDBは、本番のデプロイだけが本番用で、ほかは開発用になる
 *
 * - astro dev: modeがdevelopmentになる
 * - cf previews deploy: isPreviewがtrueになる
 * - astro buildとcf deploy: modeがproductionになる
 *
 * 使わない側のDBの認証情報は宣言しない。宣言していない値はWorkerに渡らないため、
 * ローカルの開発サーバーやプレビューから本番用DBにつながることはない
 */
export default defineConfig(({ mode, isPreview }) => {
  if (isPreview) {
    return {
      worker: {
        // プレビューは本番のWorkerにぶら下がるため、名前を揃える
        name: "cinelog",
        compatibilityDate: "2026-12-01",
        env: developmentEnv,
      },
    };
  }

  if (mode === "development") {
    return {
      worker: {
        // 誤ってデプロイしても本番を上書きしないよう、名前を分ける
        name: "cinelog-dev",
        compatibilityDate: "2026-12-01",
        env: developmentEnv,
      },
    };
  }

  return {
    worker: {
      name: "cinelog",
      compatibilityDate: "2026-12-01",
      domains: ["cinelog.whyk.dev"],
      // 本番のURLは独自ドメインだけにし、workers.devはプレビューにだけ使う
      workersDev: false,
      previewUrls: true,
      env: {
        ...commonEnv,
        DB_USERNAME: bindings.secret(),
        DB_PASSWORD: bindings.secret(),
        // 開発用DBへの登録で外部サイトを再ビルドしないよう、本番でだけ宣言する
        DEPLOY_HOOK_URLS: bindings.secret(),
      },
    },
  };
});
