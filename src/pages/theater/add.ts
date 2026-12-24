import type { APIRoute } from "astro";
import { ulid } from "ulid";
import { getUrlParams, redirectResponse } from "~/core/api.ts";
import { createDb } from "~/core/db.ts";
import { isLoggedIn } from "~/core/session.ts";
import { validateMasterName } from "~/core/validate.ts";
import { theaterTable } from "~/db/schema.ts";
import type { NewTheater } from "~/db/model.ts";

export const POST: APIRoute = async ({ request, cookies }) => {
  const body = await getUrlParams(request);

  if (!isLoggedIn(cookies)) {
    return redirectResponse("/login");
  }

  const name = body.get("theater");
  const errorCode = validateMasterName(name);
  if (errorCode) return redirectResponse(`/dashboard?error=${errorCode}`);

  const newTheater: NewTheater = { id: ulid(), name: name! };

  try {
    await createDb().insert(theaterTable).values(newTheater);
  } catch (error) {
    console.error(error);
    // nameはUNIQUE制約のため、重複登録でもここに到達する
    return redirectResponse("/dashboard?error=duplicate-name");
  }

  return redirectResponse("/dashboard");
};
