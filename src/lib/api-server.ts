import { headers } from "next/headers";

import type {
  ApiErrorResponse,
  GeocodeApiResponse,
  WeatherApiResponse,
} from "@/lib/types";
import { ApiClientError } from "@/lib/types";

async function getBaseUrl(): Promise<string> {
  const headerList = await headers();
  const host = headerList.get("host");

  if (host) {
    const protocol = host.startsWith("localhost") ? "http" : "https";
    return `${protocol}://${host}`;
  }

  return `http://localhost:${process.env.PORT ?? 3000}`;
}

async function parseApiResponse<T>(response: Response): Promise<T> {
  const data = (await response.json()) as T | ApiErrorResponse;

  if (!response.ok) {
    const error = data as ApiErrorResponse;
    throw new ApiClientError(
      error.error ?? "요청 처리 중 오류가 발생했습니다.",
      response.status,
    );
  }

  return data as T;
}

export async function getGeocodeFromApi(
  query: string,
  limit = 5,
): Promise<GeocodeApiResponse> {
  const params = new URLSearchParams({
    q: query,
    limit: String(limit),
  });
  const baseUrl = await getBaseUrl();
  const response = await fetch(`${baseUrl}/api/geocode?${params.toString()}`, {
    cache: "no-store",
  });

  return parseApiResponse<GeocodeApiResponse>(response);
}

export async function getWeatherFromApi(params: {
  lat: number;
  lon: number;
  name?: string;
  country?: string;
}): Promise<WeatherApiResponse> {
  const searchParams = new URLSearchParams({
    lat: String(params.lat),
    lon: String(params.lon),
  });

  if (params.name) searchParams.set("name", params.name);
  if (params.country) searchParams.set("country", params.country);

  const baseUrl = await getBaseUrl();
  const response = await fetch(
    `${baseUrl}/api/weather?${searchParams.toString()}`,
    { cache: "no-store" },
  );

  return parseApiResponse<WeatherApiResponse>(response);
}
