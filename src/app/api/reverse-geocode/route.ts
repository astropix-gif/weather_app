import { NextRequest, NextResponse } from "next/server";

import {
  apiError,
  handleApiRouteError,
  parseCoordinates,
} from "@/lib/api-utils";
import { fetchReverseGeocodeLocation } from "@/lib/openweather";
import type { GeocodeApiResponse } from "@/lib/types";

export async function GET(request: NextRequest) {
  const coords = parseCoordinates(
    request.nextUrl.searchParams.get("lat"),
    request.nextUrl.searchParams.get("lon"),
  );

  if (!coords) {
    return apiError(
      "lat, lon 파라미터가 필요하며 유효한 좌표 범위여야 합니다.",
      400,
    );
  }

  try {
    const location = await fetchReverseGeocodeLocation(coords.lat, coords.lon);

    if (!location) {
      return apiError("현재 위치의 지역 정보를 찾을 수 없습니다.", 404);
    }

    return NextResponse.json<GeocodeApiResponse>([location]);
  } catch (error) {
    return handleApiRouteError(error, "현재 위치 조회 중 오류가 발생했습니다.");
  }
}
