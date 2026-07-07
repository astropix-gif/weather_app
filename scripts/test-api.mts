const BASE_URL = process.env.TEST_BASE_URL ?? "http://localhost:3000";

type ApiError = { error: string; status?: number };

async function request<T>(path: string): Promise<{ ok: true; data: T } | { ok: false; status: number; error: string }> {
  const response = await fetch(`${BASE_URL}${path}`);
  const data = (await response.json()) as T | ApiError;

  if (!response.ok) {
    return {
      ok: false,
      status: response.status,
      error: (data as ApiError).error ?? "Unknown error",
    };
  }

  return { ok: true, data: data as T };
}

async function main() {
  console.log(`=== Phase 1 API Route 테스트 (${BASE_URL}) ===\n`);

  console.log("1. GET /api/geocode?q=Seoul");
  const geocode = await request<Array<{ name: string; country: string; lat: number; lon: number }>>(
    "/api/geocode?q=Seoul&limit=3",
  );

  if (!geocode.ok) {
    throw new Error(`Geocode failed (${geocode.status}): ${geocode.error}`);
  }

  console.log(`   ✅ ${geocode.data.length}건`);
  for (const item of geocode.data) {
    console.log(`   - ${item.name}, ${item.country}`);
  }

  const seoul = geocode.data.find((item) => item.country === "KR");
  if (!seoul) throw new Error("Seoul(KR) not found");

  console.log("\n2. GET /api/weather");
  const weather = await request<{
    current: { temp: number; description: string };
    hourly: unknown[];
    daily: unknown[];
  }>(
    `/api/weather?lat=${seoul.lat}&lon=${seoul.lon}&name=${seoul.name}&country=${seoul.country}`,
  );

  if (!weather.ok) {
    throw new Error(`Weather failed (${weather.status}): ${weather.error}`);
  }

  console.log(`   ✅ ${weather.data.current.temp}°C, ${weather.data.current.description}`);
  console.log(`   시간별: ${weather.data.hourly.length}건, 일별: ${weather.data.daily.length}건`);

  console.log("\n3. Error cases");
  const missingQ = await request("/api/geocode");
  console.log(
    missingQ.ok
      ? "   ❌ missing q should fail"
      : `   ✅ missing q → ${missingQ.status}: ${missingQ.error}`,
  );

  const invalidCoords = await request("/api/weather?lat=999&lon=0");
  console.log(
    invalidCoords.ok
      ? "   ❌ invalid coords should fail"
      : `   ✅ invalid coords → ${invalidCoords.status}: ${invalidCoords.error}`,
  );

  const notFound = await request("/api/geocode?q=zzzznonexistentcity12345");
  console.log(
    notFound.ok
      ? "   ❌ unknown city should fail"
      : `   ✅ unknown city → ${notFound.status}: ${notFound.error}`,
  );

  console.log("\n✅ Phase 1 API Route 테스트 성공");
}

main().catch((error) => {
  console.error("\n❌ 테스트 실패:", error instanceof Error ? error.message : error);
  process.exit(1);
});
