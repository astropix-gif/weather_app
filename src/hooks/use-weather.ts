"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { fetchWeather } from "@/lib/api-client";
import {
  addRecentLocation,
  getLastLocation,
  saveLastLocation,
} from "@/lib/location-storage";
import { ApiClientError } from "@/lib/types";
import type { GeocodeResult, WeatherData } from "@/lib/types";

export function useWeather() {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [initialized, setInitialized] = useState(false);
  const lastLocationRef = useRef<GeocodeResult | null>(null);
  const autoLoadedRef = useRef(false);
  const abortControllerRef = useRef<AbortController | null>(null);

  const loadWeather = useCallback(async (location: GeocodeResult) => {
    abortControllerRef.current?.abort();

    const controller = new AbortController();
    abortControllerRef.current = controller;

    lastLocationRef.current = location;
    saveLastLocation(location);
    addRecentLocation(location);
    setLoading(true);
    setError(null);

    try {
      const data = await fetchWeather(
        {
          lat: location.lat,
          lon: location.lon,
          name: location.name,
          country: location.country,
        },
        { signal: controller.signal },
      );

      if (controller.signal.aborted) return;

      setWeather(data);
    } catch (err) {
      if (controller.signal.aborted) return;
      if (err instanceof Error && err.name === "AbortError") return;

      setWeather(null);
      setError(
        err instanceof ApiClientError
          ? err.message
          : "날씨 정보를 불러오지 못했습니다.",
      );
    } finally {
      if (!controller.signal.aborted) {
        setLoading(false);
        setInitialized(true);
      }
    }
  }, []);

  useEffect(() => {
    if (autoLoadedRef.current) return;
    autoLoadedRef.current = true;

    const lastLocation = getLastLocation();
    if (!lastLocation) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- 저장된 지역 없음
      setInitialized(true);
      return;
    }

    void loadWeather(lastLocation);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- mount 시 1회 자동 로드
  }, []);

  useEffect(() => {
    return () => abortControllerRef.current?.abort();
  }, []);

  const retry = useCallback(async () => {
    if (lastLocationRef.current) {
      await loadWeather(lastLocationRef.current);
    }
  }, [loadWeather]);

  const reset = useCallback(() => {
    abortControllerRef.current?.abort();
    lastLocationRef.current = null;
    setWeather(null);
    setError(null);
    setLoading(false);
    setInitialized(true);
  }, []);

  return {
    weather,
    loading,
    error,
    initialized,
    loadWeather,
    retry,
    reset,
  };
}
