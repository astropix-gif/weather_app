import { NextRequest, NextResponse } from "next/server";

import {
  apiError,
  handleApiRouteError,
  parseLimit,
} from "@/lib/api-utils";
import { fetchGeocodeLocations } from "@/lib/openweather";
import type { GeocodeApiResponse } from "@/lib/types";

export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams.get("q")?.trim();

  if (!query) {
    return apiError("q 파라미터가 필요합니다.", 400);
  }

  if (query.length < 2) {
    return apiError("검색어는 2자 이상 입력해주세요.", 400);
  }

  const limit = parseLimit(request.nextUrl.searchParams.get("limit"));
  if (limit === null) {
    return apiError("limit은 1~10 사이의 정수여야 합니다.", 400);
  }

  try {
    const locations = await fetchGeocodeLocations(query, limit);

    if (locations.length === 0) {
      return apiError("검색 결과가 없습니다.", 404);
    }

    return NextResponse.json<GeocodeApiResponse>(locations);
  } catch (error) {
    return handleApiRouteError(error, "지역 검색 중 오류가 발생했습니다.");
  }
}
