# Weather App

지역을 선택해 **현재 날씨**와 **시간별·일별 예보**를 확인하는 Next.js 웹 애플리케이션입니다.

## 주요 기능

- 도시명 검색 (Geocoding API)
- 현재 날씨 및 예보 조회
- 시간별 / 일별 예보 Tabs 전환
- 최근 검색 지역 저장 (localStorage, 최대 5건)
- 재방문 시 마지막 지역 자동 로드
- 현재 위치(GPS) 기반 날씨 조회
- 다크모드 지원
- OpenWeather API Key 서버 사이드 보호 (BFF 패턴)

## 기술 스택

| 구분 | 기술 |
|------|------|
| Framework | Next.js 16 (App Router) |
| UI | shadcn/ui, Tailwind CSS v4 |
| Language | TypeScript |
| Data | OpenWeatherMap API |

## 시작하기

### 1. 의존성 설치

```bash
npm install
```

### 2. 환경 변수 설정

`.env.example`을 복사해 `.env.local`을 생성하고 API Key를 입력합니다.

```bash
cp .env.example .env.local
```

```env
OPENWEATHER_API_KEY=발급받은_API_키
```

API Key는 [OpenWeatherMap](https://home.openweathermap.org/api_keys)에서 발급할 수 있습니다.

### 3. 개발 서버 실행

```bash
npm run dev
```

Windows PowerShell 실행 정책 오류 시:

```bat
dev.bat
```

```bash
npm.cmd run dev
```

| 페이지 | URL |
|--------|-----|
| 홈 | http://localhost:3000 |
| API 테스트 | http://localhost:3000/test |

## npm 스크립트

| 명령 | 설명 |
|------|------|
| `npm run dev` | 개발 서버 (포트 3000) |
| `npm run build` | 프로덕션 빌드 |
| `npm run start` | 프로덕션 서버 실행 |
| `npm run lint` | ESLint 검사 |
| `npm run test:api` | API Route 통합 테스트 (dev 서버 필요) |

## API 엔드포인트

| Method | Endpoint | 설명 |
|--------|----------|------|
| GET | `/api/geocode?q=도시명&limit=5` | 지역 검색 |
| GET | `/api/weather?lat=&lon=` | 날씨 조회 |
| GET | `/api/reverse-geocode?lat=&lon=` | 좌표 → 지역명 |

## 프로젝트 구조

```
src/
├── app/
│   ├── api/           # Route Handler (BFF)
│   ├── test/          # API 연동 테스트 페이지
│   ├── layout.tsx
│   └── page.tsx
├── components/        # UI 컴포넌트
├── hooks/             # use-weather, use-debounce
└── lib/               # API 클라이언트, OpenWeather 유틸, 타입
```

## 배포

프로덕션 배포 시 `.env.local` 대신 호스팅 환경에 `OPENWEATHER_API_KEY`를 설정하세요.

SEO를 위해 배포 URL이 있으면 `NEXT_PUBLIC_APP_URL`도 설정하는 것을 권장합니다.

```bash
npm run build
npm run start
```

## 데이터 출처

날씨 데이터는 [OpenWeather](https://openweathermap.org)에서 제공합니다.
