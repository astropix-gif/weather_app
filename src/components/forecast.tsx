"use client";

import Image from "next/image";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { getWeatherIconUrl } from "@/lib/openweather";
import type { DailyForecast, HourlyForecast, WeatherData } from "@/lib/types";

type ForecastProps = {
  weather: WeatherData | null;
  loading: boolean;
};

function formatHour(iso: string) {
  return new Date(iso).toLocaleString("ko-KR", {
    hour: "numeric",
    minute: "2-digit",
  });
}

function formatDay(date: string) {
  return new Date(`${date}T12:00:00`).toLocaleString("ko-KR", {
    weekday: "short",
    month: "numeric",
    day: "numeric",
  });
}

function ForecastSkeleton() {
  return (
    <Card>
      <CardHeader>
        <Skeleton className="h-6 w-24" />
        <Skeleton className="h-4 w-40" />
      </CardHeader>
      <CardContent>
        <div className="flex gap-3 overflow-hidden">
          {Array.from({ length: 5 }).map((_, index) => (
            <div
              key={index}
              className="flex min-w-[88px] flex-col items-center gap-2 rounded-lg border p-3"
            >
              <Skeleton className="h-4 w-12" />
              <Skeleton className="size-10 rounded-full" />
              <Skeleton className="h-5 w-10" />
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

function HourlyItem({ item }: { item: HourlyForecast }) {
  return (
    <div className="flex min-w-[88px] shrink-0 flex-col items-center gap-2 rounded-lg border bg-card p-3 text-center">
      <span className="text-xs text-muted-foreground">{formatHour(item.time)}</span>
      <Image
        src={getWeatherIconUrl(item.icon)}
        alt={item.description}
        width={40}
        height={40}
        unoptimized
      />
      <span className="text-sm font-semibold">{item.temp.toFixed(0)}°</span>
      <span className="line-clamp-2 text-xs capitalize text-muted-foreground">
        {item.description}
      </span>
    </div>
  );
}

function DailyItem({ item }: { item: DailyForecast }) {
  return (
    <div className="flex min-w-[100px] shrink-0 flex-col items-center gap-2 rounded-lg border bg-card p-3 text-center sm:min-w-[112px]">
      <span className="text-xs text-muted-foreground">{formatDay(item.date)}</span>
      <Image
        src={getWeatherIconUrl(item.icon)}
        alt={item.description}
        width={40}
        height={40}
        unoptimized
      />
      <div className="flex items-center gap-1 text-sm font-semibold">
        <span>{item.tempMax.toFixed(0)}°</span>
        <span className="font-normal text-muted-foreground">/</span>
        <span className="font-normal text-muted-foreground">
          {item.tempMin.toFixed(0)}°
        </span>
      </div>
      <span className="line-clamp-2 text-xs capitalize text-muted-foreground">
        {item.description}
      </span>
    </div>
  );
}

function ForecastList({
  items,
  type,
}: {
  items: HourlyForecast[] | DailyForecast[];
  type: "hourly" | "daily";
}) {
  if (items.length === 0) {
    return (
      <p className="py-8 text-center text-sm text-muted-foreground">
        예보 데이터가 없습니다.
      </p>
    );
  }

  return (
    <ScrollArea className="w-full whitespace-nowrap">
      <div className="flex w-max gap-3 pb-3">
        {type === "hourly"
          ? (items as HourlyForecast[]).map((item) => (
              <HourlyItem key={item.time} item={item} />
            ))
          : (items as DailyForecast[]).map((item) => (
              <DailyItem key={item.date} item={item} />
            ))}
      </div>
      <ScrollBar orientation="horizontal" />
    </ScrollArea>
  );
}

export function Forecast({ weather, loading }: ForecastProps) {
  if (loading) {
    return <ForecastSkeleton />;
  }

  if (!weather) {
    return null;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>예보</CardTitle>
        <CardDescription>
          시간별 {weather.hourly.length}건 · 일별 {weather.daily.length}건
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="hourly" className="w-full">
          <TabsList className="mb-4 w-full sm:w-auto">
            <TabsTrigger value="hourly" className="flex-1 sm:flex-none">
              시간별
            </TabsTrigger>
            <TabsTrigger value="daily" className="flex-1 sm:flex-none">
              일별
            </TabsTrigger>
          </TabsList>

          <TabsContent value="hourly">
            <ForecastList items={weather.hourly} type="hourly" />
          </TabsContent>

          <TabsContent value="daily">
            <ForecastList items={weather.daily} type="daily" />
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
