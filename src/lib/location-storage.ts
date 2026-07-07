import type { GeocodeResult } from "@/lib/types";

const LAST_LOCATION_KEY = "weather-app:last-location";
const RECENT_LOCATIONS_KEY = "weather-app:recent-locations";
const MAX_RECENT_LOCATIONS = 5;

function isGeocodeResult(value: unknown): value is GeocodeResult {
  if (!value || typeof value !== "object") return false;
  const location = value as GeocodeResult;
  return (
    typeof location.name === "string" &&
    typeof location.country === "string" &&
    typeof location.lat === "number" &&
    typeof location.lon === "number"
  );
}

function readJson<T>(key: string, validate: (value: unknown) => value is T): T | null {
  if (typeof window === "undefined") return null;

  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    return validate(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

function writeJson(key: string, value: unknown) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(key, JSON.stringify(value));
}

function isGeocodeResultArray(value: unknown): value is GeocodeResult[] {
  return Array.isArray(value) && value.every(isGeocodeResult);
}

export function getLastLocation(): GeocodeResult | null {
  return readJson(LAST_LOCATION_KEY, isGeocodeResult);
}

export function saveLastLocation(location: GeocodeResult) {
  writeJson(LAST_LOCATION_KEY, location);
}

export function getRecentLocations(): GeocodeResult[] {
  return readJson(RECENT_LOCATIONS_KEY, isGeocodeResultArray) ?? [];
}

export function addRecentLocation(location: GeocodeResult): GeocodeResult[] {
  const filtered = getRecentLocations().filter(
    (item) =>
      item.lat !== location.lat ||
      item.lon !== location.lon ||
      item.name !== location.name,
  );

  const next = [location, ...filtered].slice(0, MAX_RECENT_LOCATIONS);
  writeJson(RECENT_LOCATIONS_KEY, next);
  return next;
}

export function formatLocationLabel(location: GeocodeResult) {
  return [location.name, location.state, location.country]
    .filter(Boolean)
    .join(", ");
}
