"use client";

import Link from "next/link";

import { ThemeToggle } from "@/components/theme-toggle";
import { WeatherDashboard } from "@/components/weather-dashboard";

export function HomePage() {
  return (
    <div className="flex min-h-full flex-col">
      <header className="border-b">
        <div className="mx-auto flex w-full max-w-3xl items-center justify-between gap-4 px-4 py-4">
          <div>
            <h1 className="text-lg font-semibold">Weather App</h1>
            <p className="text-sm text-muted-foreground">
              지역을 선택해 현재 날씨를 확인하세요
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/test"
              className="text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
            >
              API 테스트
            </Link>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-4 py-8">
        <WeatherDashboard />
      </main>

      <footer className="border-t">
        <p className="mx-auto w-full max-w-3xl px-4 py-4 text-center text-xs text-muted-foreground">
          날씨 데이터 제공:{" "}
          <a
            href="https://openweathermap.org"
            target="_blank"
            rel="noopener noreferrer"
            className="underline-offset-4 hover:underline"
          >
            OpenWeather
          </a>
        </p>
      </footer>
    </div>
  );
}
