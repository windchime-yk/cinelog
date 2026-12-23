import { defineMiddleware } from "astro:middleware";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "X-API-KEY",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
};

/** /api 配下にCORSヘッダを付ける */
export const onRequest = defineMiddleware(async ({ request, url }, next) => {
  if (url.pathname !== "/api" && !url.pathname.startsWith("/api/")) {
    return next();
  }

  if (request.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: CORS_HEADERS });
  }

  const response = await next();
  const headers = new Headers(response.headers);
  for (const [key, value] of Object.entries(CORS_HEADERS)) {
    headers.set(key, value);
  }
  return new Response(response.body, { status: response.status, headers });
});
