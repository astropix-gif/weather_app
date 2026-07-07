export function getSiteUrl() {
  return process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
}

export const siteConfig = {
  name: "Weather App",
  description: "지역을 선택해 현재 날씨와 예보를 확인하는 웹 서비스",
  locale: "ko_KR",
} as const;
