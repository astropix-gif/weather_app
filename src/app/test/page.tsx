import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { CheckCircle2, XCircle } from "lucide-react";

import { getGeocodeFromApi, getWeatherFromApi } from "@/lib/api-server";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getOpenWeatherApiKey, getWeatherIconUrl } from "@/lib/openweather";
import { siteConfig } from "@/lib/site";
import { ApiClientError } from "@/lib/types";
import type { WeatherData } from "@/lib/types";

export const metadata: Metadata = {
  title: "API 연동 테스트",
  description: "OpenWeather API Route 연동 상태를 확인하는 페이지입니다.",
  openGraph: {
    title: `API 연동 테스트 | ${siteConfig.name}`,
    description: "Geocoding 및 Weather API Route 동작을 검증합니다.",
  },
};

export const dynamic = "force-dynamic";

type TestResult =
  | {
      success: true;
      apiKeyConfigured: true;
      testedAt: string;
      locations: Awaited<ReturnType<typeof getGeocodeFromApi>>;
      weather: WeatherData;
    }
  | {
      success: false;
      apiKeyConfigured: boolean;
      testedAt: string;
      error: string;
    };

async function runIntegrationTest(): Promise<TestResult> {
  const testedAt = new Date().toISOString();

  try {
    getOpenWeatherApiKey();
  } catch {
    return {
      success: false,
      apiKeyConfigured: false,
      testedAt,
      error:
        "OPENWEATHER_API_KEY가 설정되지 않았습니다. .env.local 파일을 확인하세요.",
    };
  }

  try {
    const locations = await getGeocodeFromApi("Seoul", 3);
    const seoul = locations.find((location) => location.country === "KR");

    if (!seoul) {
      return {
        success: false,
        apiKeyConfigured: true,
        testedAt,
        error: "Seoul(KR) 검색 결과를 찾을 수 없습니다.",
      };
    }

    const weather = await getWeatherFromApi({
      lat: seoul.lat,
      lon: seoul.lon,
      name: seoul.name,
      country: seoul.country,
    });

    return {
      success: true,
      apiKeyConfigured: true,
      testedAt,
      locations,
      weather,
    };
  } catch (error) {
    return {
      success: false,
      apiKeyConfigured: true,
      testedAt,
      error:
        error instanceof ApiClientError
          ? error.message
          : "API Route 연동 테스트 중 오류가 발생했습니다.",
    };
  }
}

function formatDateTime(iso: string) {
  return new Date(iso).toLocaleString("ko-KR", {
    dateStyle: "medium",
    timeStyle: "medium",
  });
}

export default async function TestPage() {
  const result = await runIntegrationTest();

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-10">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold">API Route 연동 테스트</h1>
          <p className="text-sm text-muted-foreground">
            Phase 1 API 레이어(/api/geocode, /api/weather) 동작을 확인합니다.
          </p>
        </div>
        <Button variant="outline" nativeButton={false} render={<Link href="/" />}>
          홈으로
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>테스트 요약</CardTitle>
          <CardDescription>
            테스트 시각: {formatDateTime(result.testedAt)}
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <div className="flex items-center gap-2 text-sm">
            {result.apiKeyConfigured ? (
              <CheckCircle2 className="size-4 text-green-600" />
            ) : (
              <XCircle className="size-4 text-destructive" />
            )}
            <span>
              API Key:{" "}
              {result.apiKeyConfigured ? "설정됨" : "미설정 (.env.local 확인)"}
            </span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            {result.success ? (
              <CheckCircle2 className="size-4 text-green-600" />
            ) : (
              <XCircle className="size-4 text-destructive" />
            )}
            <span>API Route 결과: {result.success ? "성공" : "실패"}</span>
          </div>
          <Button
            variant="outline"
            nativeButton={false}
            render={<Link href="/test" />}
          >
            다시 테스트
          </Button>
        </CardContent>
      </Card>

      {!result.success && (
        <Alert variant="destructive">
          <XCircle />
          <AlertTitle>테스트 실패</AlertTitle>
          <AlertDescription>{result.error}</AlertDescription>
        </Alert>
      )}

      {result.success && (
        <>
          <Card>
            <CardHeader>
              <CardTitle>1. Geocoding API — Seoul 검색</CardTitle>
              <CardDescription>GET /api/geocode?q=Seoul&amp;limit=3</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm">
                {result.locations.map((location) => (
                  <li
                    key={`${location.name}-${location.country}-${location.lat}`}
                    className="rounded-md border px-3 py-2"
                  >
                    <span className="font-medium">
                      {location.name}, {location.country}
                    </span>
                    <span className="text-muted-foreground">
                      {" "}
                      ({location.lat.toFixed(4)}, {location.lon.toFixed(4)})
                    </span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>
                2. Weather API — {result.weather.location.name} 날씨
              </CardTitle>
              <CardDescription>
                GET /api/weather?lat={result.weather.location.lat}&amp;lon=
                {result.weather.location.lon}
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <div className="flex items-center gap-4">
                <Image
                  src={getWeatherIconUrl(result.weather.current.icon)}
                  alt={result.weather.current.description}
                  width={64}
                  height={64}
                  unoptimized
                />
                <div>
                  <p className="text-3xl font-semibold">
                    {result.weather.current.temp.toFixed(1)}°C
                  </p>
                  <p className="text-muted-foreground capitalize">
                    {result.weather.current.description}
                  </p>
                </div>
              </div>

              <dl className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
                <div>
                  <dt className="text-muted-foreground">체감</dt>
                  <dd className="font-medium">
                    {result.weather.current.feelsLike.toFixed(1)}°C
                  </dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">습도</dt>
                  <dd className="font-medium">
                    {result.weather.current.humidity}%
                  </dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">풍속</dt>
                  <dd className="font-medium">
                    {result.weather.current.windSpeed} m/s
                  </dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">갱신</dt>
                  <dd className="font-medium">
                    {formatDateTime(result.weather.current.updatedAt)}
                  </dd>
                </div>
              </dl>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <h3 className="mb-2 text-sm font-medium">
                    시간별 예보 ({result.weather.hourly.length}건)
                  </h3>
                  <ul className="space-y-1 text-sm text-muted-foreground">
                    {result.weather.hourly.map((item) => (
                      <li key={item.time}>
                        {formatDateTime(item.time)} — {item.temp.toFixed(1)}°C,{" "}
                        {item.description}
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h3 className="mb-2 text-sm font-medium">
                    일별 예보 ({result.weather.daily.length}건)
                  </h3>
                  <ul className="space-y-1 text-sm text-muted-foreground">
                    {result.weather.daily.map((item) => (
                      <li key={item.date}>
                        {item.date} — {item.tempMin.toFixed(1)}°C /{" "}
                        {item.tempMax.toFixed(1)}°C, {item.description}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
