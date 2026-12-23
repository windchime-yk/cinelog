import type { APIRoute } from "astro";
import { getApiCode } from "~/core/api.ts";
import { getApiMovies } from "~/core/db.ts";
import { STATUS_CODE } from "~/core/http.ts";
import type { PickApiMovie } from "~/db/model.ts";
import type { CommonApiResponse } from "~/model.ts";

const isInvalidApiKey = (key: string | null): boolean =>
  key !== process.env.API_KEY;

export const GET: APIRoute = async ({ request, url }) => {
  const limit = url.searchParams.get("limit");
  const distinct = url.searchParams.get("distinct");
  const apiKey = request.headers.get("X-API-KEY");

  const method = request.method;
  if (isInvalidApiKey(apiKey)) {
    const unauthorized: CommonApiResponse = {
      code: getApiCode({ method, status: STATUS_CODE.Unauthorized }),
      message: "有効なAPIキーをX-API-KEYヘッダに指定してください",
    };
    return Response.json(unauthorized, {
      status: STATUS_CODE.Unauthorized,
    });
  }

  const movies = await getApiMovies(!!distinct);
  const result: PickApiMovie[] = limit
    ? movies.slice(0, Number(limit))
    : movies;

  return Response.json(result);
};
