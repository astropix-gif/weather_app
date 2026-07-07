"use client";

import Image from "next/image";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { getWeatherIconUrl } from "@/lib/openweather";
import type { WeatherData } from "@/lib/types";

type CurrentWeatherProps = {
  weather: WeatherData | null;
  loading: boolean;
  error: string | null;
  onRetry?: () => void;
};

function formatDateTime(iso: string) {
  return new Date(iso).toLocaleString("ko-KR", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function formatLocationName(weather: WeatherData) {
  const { location } = weather;
  return [location.name, location.state, location.country]
    .filter(Boolean)
    .join(", ");
}

function CurrentWeatherSkeleton() {
  return (
    <Card>
      <CardHeader>
        <Skeleton className="h-6 w-40" />
        <Skeleton className="h-4 w-24" />
      </CardHeader>
      <CardContent className="flex flex-col gap-6">
        <div className="flex items-center gap-4">
          <Skeleton className="size-16 rounded-full" />
          <div className="space-y-2">
            <Skeleton className="h-10 w-28" />
            <Skeleton className="h-4 w-20" />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="space-y-2">
              <Skeleton className="h-4 w-12" />
              <Skeleton className="h-5 w-16" />
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

export function CurrentWeather({
  weather,
  loading,
  error,
  onRetry,
}: CurrentWeatherProps) {
  if (loading) {
    return <CurrentWeatherSkeleton />;
  }

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertTitle>날씨 정보를 불러올 수 없습니다</AlertTitle>
        <AlertDescription className="flex flex-col gap-3">
          <span>{error}</span>
          {onRetry && (
            <Button variant="outline" size="sm" className="w-fit" onClick={onRetry}>
              다시 시도
            </Button>
          )}
        </AlertDescription>
      </Alert>
    );
  }

  if (!weather) {
    return (
      <Card>
        <CardContent className="py-12 text-center text-muted-foreground">
          지역을 검색하고 선택하면 현재 날씨가 표시됩니다.
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{formatLocationName(weather)}</CardTitle>
        <CardDescription>
          갱신: {formatDateTime(weather.current.updatedAt)}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-6">
        <div className="flex items-center gap-4">
          <Image
            src={getWeatherIconUrl(weather.current.icon)}
            alt={weather.current.description}
            width={72}
            height={72}
            unoptimized
          />
          <div>
            <p className="text-4xl font-semibold tracking-tight">
              {weather.current.temp.toFixed(1)}°C
            </p>
            <p className="capitalize text-muted-foreground">
              {weather.current.description}
            </p>
          </div>
        </div>

        <dl className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div>
            <dt className="text-sm text-muted-foreground">체감 온도</dt>
            <dd className="font-medium">
              {weather.current.feelsLike.toFixed(1)}°C
            </dd>
          </div>
          <div>
            <dt className="text-sm text-muted-foreground">습도</dt>
            <dd className="font-medium">{weather.current.humidity}%</dd>
          </div>
          <div>
            <dt className="text-sm text-muted-foreground">풍속</dt>
            <dd className="font-medium">{weather.current.windSpeed} m/s</dd>
          </div>
          <div>
            <dt className="text-sm text-muted-foreground">좌표</dt>
            <dd className="font-medium">
              {weather.location.lat.toFixed(2)}, {weather.location.lon.toFixed(2)}
            </dd>
          </div>
        </dl>
      </CardContent>
    </Card>
  );
}
