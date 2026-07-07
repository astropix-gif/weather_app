import type {
  CurrentWeather,
  DailyForecast,
  GeocodeResult,
  HourlyForecast,
  Location,
  WeatherData,
} from "@/lib/types";

const GEOCODING_URL = "https://api.openweathermap.org/geo/1.0/direct";
const REVERSE_GEOCODING_URL = "https://api.openweathermap.org/geo/1.0/reverse";
const CURRENT_WEATHER_URL = "https://api.openweathermap.org/data/2.5/weather";
const FORECAST_URL = "https://api.openweathermap.org/data/2.5/forecast";

const DEFAULT_UNITS = "metric";
const DEFAULT_LANG = "kr";

export class OpenWeatherApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message);
    this.name = "OpenWeatherApiError";
  }
}

type GeocodeApiItem = {
  name: string;
  lat: number;
  lon: number;
  country: string;
  state?: string;
};

type CurrentWeatherApiResponse = {
  dt: number;
  main: {
    temp: number;
    feels_like: number;
    humidity: number;
  };
  wind: {
    speed: number;
  };
  weather: Array<{
    description: string;
    icon: string;
  }>;
};

type ForecastApiItem = {
  dt: number;
  main: {
    temp: number;
    temp_min: number;
    temp_max: number;
  };
  weather: Array<{
    description: string;
    icon: string;
  }>;
};

type ForecastApiResponse = {
  list: ForecastApiItem[];
};

export function getOpenWeatherApiKey(): string {
  const apiKey = process.env.OPENWEATHER_API_KEY;

  if (!apiKey || apiKey === "your_api_key_here") {
    throw new OpenWeatherApiError(
      "OPENWEATHER_API_KEY가 설정되지 않았습니다. .env.local 파일을 확인하세요.",
      500,
    );
  }

  return apiKey;
}

export function getWeatherIconUrl(icon: string): string {
  return `https://openweathermap.org/img/wn/${icon}@2x.png`;
}

async function fetchOpenWeather<T>(url: string): Promise<T> {
  const response = await fetch(url, { next: { revalidate: 300 } });

  if (!response.ok) {
    const message =
      response.status === 401
        ? "OpenWeather API Key가 유효하지 않습니다."
        : response.status === 404
          ? "요청한 지역의 날씨 정보를 찾을 수 없습니다."
          : "날씨 정보를 가져오는 중 오류가 발생했습니다.";

    throw new OpenWeatherApiError(message, response.status);
  }

  return response.json() as Promise<T>;
}

function buildUrl(baseUrl: string, params: Record<string, string>): string {
  const searchParams = new URLSearchParams(params);
  return `${baseUrl}?${searchParams.toString()}`;
}

export function toLocation(item: GeocodeApiItem): GeocodeResult {
  return {
    name: item.name,
    country: item.country,
    state: item.state,
    lat: item.lat,
    lon: item.lon,
  };
}

export function toCurrentWeather(data: CurrentWeatherApiResponse): CurrentWeather {
  const weather = data.weather[0];

  return {
    temp: data.main.temp,
    feelsLike: data.main.feels_like,
    humidity: data.main.humidity,
    windSpeed: data.wind.speed,
    description: weather?.description ?? "",
    icon: weather?.icon ?? "01d",
    updatedAt: new Date(data.dt * 1000).toISOString(),
  };
}

export function toHourlyForecasts(items: ForecastApiItem[]): HourlyForecast[] {
  return items.slice(0, 8).map((item) => {
    const weather = item.weather[0];

    return {
      time: new Date(item.dt * 1000).toISOString(),
      temp: item.main.temp,
      icon: weather?.icon ?? "01d",
      description: weather?.description ?? "",
    };
  });
}

export function toDailyForecasts(items: ForecastApiItem[]): DailyForecast[] {
  const dailyMap = new Map<string, ForecastApiItem[]>();

  for (const item of items) {
    const date = new Date(item.dt * 1000).toISOString().slice(0, 10);
    const existing = dailyMap.get(date) ?? [];
    existing.push(item);
    dailyMap.set(date, existing);
  }

  return Array.from(dailyMap.entries())
    .slice(0, 5)
    .map(([date, dayItems]) => {
      const temps = dayItems.map((item) => item.main.temp);
      const midday =
        dayItems[Math.floor(dayItems.length / 2)] ?? dayItems[0];
      const weather = midday.weather[0];

      return {
        date,
        tempMin: Math.min(...temps),
        tempMax: Math.max(...temps),
        icon: weather?.icon ?? "01d",
        description: weather?.description ?? "",
      };
    });
}

export async function fetchGeocodeLocations(
  query: string,
  limit = 5,
): Promise<GeocodeResult[]> {
  const apiKey = getOpenWeatherApiKey();
  const url = buildUrl(GEOCODING_URL, {
    q: query,
    limit: String(limit),
    appid: apiKey,
  });

  const data = await fetchOpenWeather<GeocodeApiItem[]>(url);
  return data.map(toLocation);
}

export async function fetchReverseGeocodeLocation(
  lat: number,
  lon: number,
): Promise<GeocodeResult | null> {
  const apiKey = getOpenWeatherApiKey();
  const url = buildUrl(REVERSE_GEOCODING_URL, {
    lat: String(lat),
    lon: String(lon),
    limit: "1",
    appid: apiKey,
  });

  const data = await fetchOpenWeather<GeocodeApiItem[]>(url);
  return data[0] ? toLocation(data[0]) : null;
}

export async function fetchCurrentWeatherByCoords(
  lat: number,
  lon: number,
): Promise<CurrentWeather> {
  const apiKey = getOpenWeatherApiKey();
  const url = buildUrl(CURRENT_WEATHER_URL, {
    lat: String(lat),
    lon: String(lon),
    units: DEFAULT_UNITS,
    lang: DEFAULT_LANG,
    appid: apiKey,
  });

  const data = await fetchOpenWeather<CurrentWeatherApiResponse>(url);
  return toCurrentWeather(data);
}

export async function fetchForecastByCoords(
  lat: number,
  lon: number,
): Promise<{ hourly: HourlyForecast[]; daily: DailyForecast[] }> {
  const apiKey = getOpenWeatherApiKey();
  const url = buildUrl(FORECAST_URL, {
    lat: String(lat),
    lon: String(lon),
    units: DEFAULT_UNITS,
    lang: DEFAULT_LANG,
    appid: apiKey,
  });

  const data = await fetchOpenWeather<ForecastApiResponse>(url);

  return {
    hourly: toHourlyForecasts(data.list),
    daily: toDailyForecasts(data.list),
  };
}

export async function fetchWeatherData(location: Location): Promise<WeatherData> {
  const [current, forecast] = await Promise.all([
    fetchCurrentWeatherByCoords(location.lat, location.lon),
    fetchForecastByCoords(location.lat, location.lon),
  ]);

  return {
    location,
    current,
    hourly: forecast.hourly,
    daily: forecast.daily,
  };
}
