export type Location = {
  name: string;
  country: string;
  state?: string;
  lat: number;
  lon: number;
};

export type CurrentWeather = {
  temp: number;
  feelsLike: number;
  humidity: number;
  windSpeed: number;
  description: string;
  icon: string;
  updatedAt: string;
};

export type HourlyForecast = {
  time: string;
  temp: number;
  icon: string;
  description: string;
};

export type DailyForecast = {
  date: string;
  tempMin: number;
  tempMax: number;
  icon: string;
  description: string;
};

export type WeatherData = {
  location: Location;
  current: CurrentWeather;
  hourly: HourlyForecast[];
  daily: DailyForecast[];
};

export type GeocodeResult = Location;

export type GeocodeApiResponse = GeocodeResult[];

export type WeatherApiResponse = WeatherData;

export type ApiErrorResponse = {
  error: string;
  status?: number;
};

export class ApiClientError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message);
    this.name = "ApiClientError";
  }
}
