import type { APIRoute } from "astro";
import { getUrlParams, redirectResponse } from "~/core/api.ts";
import { setSessionCookie } from "~/core/session.ts";
import { isInvalidAccount } from "~/core/util.ts";

export const POST: APIRoute = async ({ request, cookies }) => {
  const body = await getUrlParams(request);
  if (!isInvalidAccount(body.get("username"), body.get("password"))) {
    setSessionCookie(cookies);
  }

  return redirectResponse("/");
};
