import { NextResponse } from "next/server";

import { OpenWeatherApiError } from "@/lib/openweather";
import type { ApiErrorResponse } from "@/lib/types";

export function apiError(
  message: string,
  status: number,
): NextResponse<ApiErrorResponse> {
  return NextResponse.json({ error: message, status }, { status });
}

export function handleApiRouteError(
  error: unknown,
  fallbackMessage: string,
): NextResponse<ApiErrorResponse> {
  if (error instanceof OpenWeatherApiError) {
    return apiError(error.message, error.status);
  }

  return apiError(fallbackMessage, 500);
}

export function parseLimit(
  value: string | null,
  defaultValue = 5,
  max = 10,
): number | null {
  if (value === null) return defaultValue;

  const limit = Number(value);
  if (!Number.isInteger(limit) || limit < 1 || limit > max) {
    return null;
  }

  return limit;
}

export function parseCoordinates(
  latParam: string | null,
  lonParam: string | null,
): { lat: number; lon: number } | null {
  if (!latParam || !lonParam) return null;

  const lat = Number(latParam);
  const lon = Number(lonParam);

  if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
    return null;
  }

  if (lat < -90 || lat > 90 || lon < -180 || lon > 180) {
    return null;
  }

  return { lat, lon };
}
