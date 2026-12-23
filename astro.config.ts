import cloudflare from "@astrojs/cloudflare";
import preact from "@astrojs/preact";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";

export default defineConfig({
  output: "server",
  publicDir: "./static",
  // セッションは core/session.ts の署名付きCookieで管理する。無効にしないとKVが自動で作られる
  session: false,
  // 画像の変換は使わない。既定のままだとCloudflare Imagesのバインディングが付く
  adapter: cloudflare({ imageService: "passthrough" }),
  integrations: [preact()],
  vite: {
    plugins: [tailwindcss()],
  },
});
