import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const envPath = resolve(process.cwd(), ".env.local");
const envContent = readFileSync(envPath, "utf8");

for (const line of envContent.split("\n")) {
  const trimmed = line.trim();
  if (!trimmed || trimmed.startsWith("#")) continue;
  const eq = trimmed.indexOf("=");
  if (eq === -1) continue;
  const key = trimmed.slice(0, eq).trim();
  const value = trimmed.slice(eq + 1).trim();
  process.env[key] ??= value;
}

const { fetchGeocodeLocations, fetchWeatherData } = await import(
  "../src/lib/openweather"
);

async function main() {
  console.log("=== OpenWeather 연동 테스트 ===\n");

  console.log("1. Geocoding API — 'Seoul' 검색");
  const locations = await fetchGeocodeLocations("Seoul", 3);
  console.log(`   결과: ${locations.length}건`);
  for (const loc of locations) {
    console.log(`   - ${loc.name}, ${loc.country} (${loc.lat}, ${loc.lon})`);
  }

  const seoul = locations[0];
  if (!seoul) {
    throw new Error("Seoul 검색 결과가 없습니다.");
  }

  console.log("\n2. Weather API — 서울 날씨 조회");
  const weather = await fetchWeatherData(seoul);
  console.log(`   지역: ${weather.location.name}, ${weather.location.country}`);
  console.log(`   현재 기온: ${weather.current.temp}°C`);
  console.log(`   체감: ${weather.current.feelsLike}°C`);
  console.log(`   습도: ${weather.current.humidity}%`);
  console.log(`   풍속: ${weather.current.windSpeed} m/s`);
  console.log(`   날씨: ${weather.current.description}`);
  console.log(`   시간별 예보: ${weather.hourly.length}건`);
  console.log(`   일별 예보: ${weather.daily.length}건`);

  console.log("\n✅ OpenWeather 연동 테스트 성공");
}

main().catch((error) => {
  console.error("\n❌ 테스트 실패:", error instanceof Error ? error.message : error);
  process.exit(1);
});
