import { NextRequest, NextResponse } from "next/server";

import {
  apiError,
  handleApiRouteError,
  parseCoordinates,
} from "@/lib/api-utils";
import { fetchWeatherData } from "@/lib/openweather";
import type { WeatherApiResponse } from "@/lib/types";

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

  const name = request.nextUrl.searchParams.get("name")?.trim() ?? "";
  const country = request.nextUrl.searchParams.get("country")?.trim() ?? "";

  try {
    const weather = await fetchWeatherData({
      name,
      country,
      lat: coords.lat,
      lon: coords.lon,
    });

    return NextResponse.json<WeatherApiResponse>(weather);
  } catch (error) {
    return handleApiRouteError(error, "날씨 조회 중 오류가 발생했습니다.");
  }
}
