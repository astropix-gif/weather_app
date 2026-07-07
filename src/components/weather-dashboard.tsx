"use client";

import { useEffect, useState } from "react";

import { CurrentWeather } from "@/components/current-weather";
import { Forecast } from "@/components/forecast";
import { LocationSearch } from "@/components/location-search";
import { RecentLocations } from "@/components/recent-locations";
import { useWeather } from "@/hooks/use-weather";
import {
  formatLocationLabel,
  getRecentLocations,
} from "@/lib/location-storage";
import type { GeocodeResult } from "@/lib/types";

export function WeatherDashboard() {
  const { weather, loading, error, initialized, loadWeather, retry } =
    useWeather();
  const [recentLocations, setRecentLocations] = useState<GeocodeResult[]>([]);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- hydration 이후 localStorage 로드
    setIsClient(true);
    setRecentLocations(getRecentLocations());
  }, []);

  async function handleSelect(location: GeocodeResult) {
    await loadWeather(location);
    setRecentLocations(getRecentLocations());
  }

  const isLoading = !initialized || loading;
  const defaultQuery =
    isClient && weather?.location
      ? formatLocationLabel(weather.location)
      : "";

  return (
    <div className="flex w-full flex-col gap-6">
      <LocationSearch
        key={isClient ? defaultQuery || "search" : "search"}
        defaultQuery={defaultQuery}
        onSelect={handleSelect}
        disabled={isLoading}
      />
      {isClient && (
        <RecentLocations
          locations={recentLocations}
          onSelect={handleSelect}
          disabled={isLoading}
        />
      )}
      <CurrentWeather
        weather={weather}
        loading={isLoading}
        error={error}
        onRetry={retry}
      />
      {!error && <Forecast weather={weather} loading={isLoading} />}
    </div>
  );
}
