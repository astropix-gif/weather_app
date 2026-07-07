"use client";

import { useCallback, useEffect, useState } from "react";
import { Clock, Loader2, LocateFixed, MapPin, Search } from "lucide-react";

import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { fetchGeocode, fetchReverseGeocode } from "@/lib/api-client";
import { useDebounce } from "@/hooks/use-debounce";
import {
  formatLocationLabel,
  getRecentLocations,
} from "@/lib/location-storage";
import { ApiClientError } from "@/lib/types";
import type { GeocodeResult } from "@/lib/types";

type LocationSearchProps = {
  onSelect: (location: GeocodeResult) => void;
  disabled?: boolean;
  defaultQuery?: string;
};

export function LocationSearch({
  onSelect,
  disabled,
  defaultQuery = "",
}: LocationSearchProps) {
  const [query, setQuery] = useState(defaultQuery);
  const [open, setOpen] = useState(false);
  const [results, setResults] = useState<GeocodeResult[]>([]);
  const [recentLocations, setRecentLocations] = useState<GeocodeResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [locating, setLocating] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [locationError, setLocationError] = useState<string | null>(null);
  const debouncedQuery = useDebounce(query, 300);

  const handleSelect = useCallback(
    (location: GeocodeResult) => {
      setQuery(formatLocationLabel(location));
      setOpen(false);
      setLocationError(null);
      onSelect(location);
    },
    [onSelect],
  );

  const handleCurrentLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setLocationError("이 브라우저에서는 위치 정보를 사용할 수 없습니다.");
      return;
    }

    setLocating(true);
    setLocationError(null);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        void (async () => {
          try {
            const locations = await fetchReverseGeocode(
              position.coords.latitude,
              position.coords.longitude,
            );
            const location = locations[0];
            if (!location) {
              setLocationError("현재 위치의 지역 정보를 찾을 수 없습니다.");
              return;
            }
            handleSelect(location);
          } catch (error) {
            setLocationError(
              error instanceof ApiClientError
                ? error.message
                : "현재 위치 조회에 실패했습니다.",
            );
          } finally {
            setLocating(false);
          }
        })();
      },
      () => {
        setLocationError("위치 권한이 거부되었거나 위치를 가져올 수 없습니다.");
        setLocating(false);
      },
      { enableHighAccuracy: false, timeout: 10000 },
    );
  }, [handleSelect]);

  useEffect(() => {
    const trimmed = debouncedQuery.trim();
    if (trimmed.length < 2) return;

    const controller = new AbortController();

    async function search() {
      setSearching(true);
      setSearchError(null);

      try {
        const locations = await fetchGeocode(trimmed, 5, {
          signal: controller.signal,
        });
        if (!controller.signal.aborted) {
          setResults(locations);
          setOpen(true);
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setResults([]);
          setSearchError(
            error instanceof ApiClientError
              ? error.message
              : "지역 검색에 실패했습니다.",
          );
          setOpen(true);
        }
      } finally {
        if (!controller.signal.aborted) {
          setSearching(false);
        }
      }
    }

    void search();

    return () => controller.abort();
  }, [debouncedQuery]);

  const isSearchable = debouncedQuery.trim().length >= 2;
  const displayResults = isSearchable ? results : [];
  const displaySearching = isSearchable && searching;
  const displayError = isSearchable ? searchError : null;
  const showRecent = open && !isSearchable && recentLocations.length > 0;
  const showDropdown = open && (isSearchable || showRecent);

  return (
    <div className="flex flex-col gap-3">
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(event) => {
              const value = event.target.value;
              setQuery(value);
              setOpen(true);
              if (value.trim().length < 2) {
                setResults([]);
                setSearchError(null);
                setSearching(false);
              }
            }}
            onFocus={() => {
              setOpen(true);
              setRecentLocations(getRecentLocations());
            }}
            onBlur={() => {
              window.setTimeout(() => setOpen(false), 150);
            }}
            placeholder="도시명을 검색하세요 (예: Seoul, 부산)"
            className="pl-9"
            disabled={disabled || locating}
            aria-label="지역 검색"
            aria-expanded={showDropdown}
            aria-autocomplete="list"
            role="combobox"
          />

          {showDropdown && (
            <div className="absolute z-50 mt-1 w-full overflow-hidden rounded-lg border bg-popover shadow-md ring-1 ring-foreground/10">
              <Command shouldFilter={false}>
                <CommandList>
                  {showRecent && (
                    <CommandGroup heading="최근 검색">
                      {recentLocations.map((location) => (
                        <CommandItem
                          key={`recent-${location.name}-${location.country}-${location.lat}`}
                          value={formatLocationLabel(location)}
                          onSelect={() => handleSelect(location)}
                        >
                          <Clock className="size-4 text-muted-foreground" />
                          <span>{formatLocationLabel(location)}</span>
                        </CommandItem>
                      ))}
                    </CommandGroup>
                  )}

                  {displaySearching && (
                    <div className="flex items-center justify-center gap-2 py-6 text-sm text-muted-foreground">
                      <Loader2 className="size-4 animate-spin" />
                      검색 중...
                    </div>
                  )}

                  {!displaySearching && displayError && (
                    <div className="px-3 py-6 text-center text-sm text-destructive">
                      {displayError}
                    </div>
                  )}

                  {!displaySearching &&
                    !displayError &&
                    isSearchable &&
                    displayResults.length === 0 && (
                      <CommandEmpty>검색 결과가 없습니다.</CommandEmpty>
                    )}

                  {!displaySearching &&
                    !displayError &&
                    displayResults.length > 0 && (
                      <CommandGroup heading="검색 결과">
                        {displayResults.map((location) => (
                          <CommandItem
                            key={`${location.name}-${location.country}-${location.lat}-${location.lon}`}
                            value={formatLocationLabel(location)}
                            onSelect={() => handleSelect(location)}
                          >
                            <MapPin className="size-4 text-muted-foreground" />
                            <span>{formatLocationLabel(location)}</span>
                          </CommandItem>
                        ))}
                      </CommandGroup>
                    )}
                </CommandList>
              </Command>
            </div>
          )}
        </div>

        <Button
          type="button"
          variant="outline"
          disabled={disabled || locating}
          onClick={handleCurrentLocation}
          aria-label="현재 위치로 날씨 조회"
        >
          {locating ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <LocateFixed className="size-4" />
          )}
          <span className="hidden sm:inline">현재 위치</span>
        </Button>
      </div>

      {locationError && (
        <p className="text-sm text-destructive">{locationError}</p>
      )}
    </div>
  );
}
