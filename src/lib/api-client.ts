import type {
  ApiErrorResponse,
  GeocodeApiResponse,
  WeatherApiResponse,
} from "@/lib/types";
import { ApiClientError } from "@/lib/types";

type FetchOptions = {
  signal?: AbortSignal;
};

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

export async function fetchGeocode(
  query: string,
  limit = 5,
  options?: FetchOptions,
): Promise<GeocodeApiResponse> {
  const params = new URLSearchParams({
    q: query,
    limit: String(limit),
  });

  const response = await fetch(`/api/geocode?${params.toString()}`, {
    signal: options?.signal,
  });
  return parseApiResponse<GeocodeApiResponse>(response);
}

export type FetchWeatherParams = {
  lat: number;
  lon: number;
  name?: string;
  country?: string;
};

export async function fetchWeather(
  params: FetchWeatherParams,
  options?: FetchOptions,
): Promise<WeatherApiResponse> {
  const searchParams = new URLSearchParams({
    lat: String(params.lat),
    lon: String(params.lon),
  });

  if (params.name) searchParams.set("name", params.name);
  if (params.country) searchParams.set("country", params.country);

  const response = await fetch(`/api/weather?${searchParams.toString()}`, {
    signal: options?.signal,
  });
  return parseApiResponse<WeatherApiResponse>(response);
}

export async function fetchReverseGeocode(
  lat: number,
  lon: number,
  options?: FetchOptions,
): Promise<GeocodeApiResponse> {
  const params = new URLSearchParams({
    lat: String(lat),
    lon: String(lon),
  });

  const response = await fetch(`/api/reverse-geocode?${params.toString()}`, {
    signal: options?.signal,
  });
  return parseApiResponse<GeocodeApiResponse>(response);
}
