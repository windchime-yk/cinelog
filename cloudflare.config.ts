import { bindings, defineConfig } from "cf/config";

/**
 * 試作用の設定。開発用DBにだけ接続する
 *
 * DEVELOPを常に有効にし、本番用のDB_USERNAMEとDB_PASSWORDは宣言しない。
 * 本番に切り替えるときは、この2点を見直すこと
 */
export default defineConfig({
  worker: {
    name: "cinelog-spike",
    compatibilityDate: "2026-12-01",
    env: {
      DEVELOP: bindings.text("true"),
      DB_HOST: bindings.secret(),
      DB_DEV_USERNAME: bindings.secret(),
      DB_DEV_PASSWORD: bindings.secret(),
      USERNAME: bindings.secret(),
      PASSWORD: bindings.secret(),
      API_KEY: bindings.secret(),
    },
  },
});
