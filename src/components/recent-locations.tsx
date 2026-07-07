"use client";

import { Clock } from "lucide-react";

import { Button } from "@/components/ui/button";
import { formatLocationLabel } from "@/lib/location-storage";
import type { GeocodeResult } from "@/lib/types";

type RecentLocationsProps = {
  locations: GeocodeResult[];
  onSelect: (location: GeocodeResult) => void;
  disabled?: boolean;
};

export function RecentLocations({
  locations,
  onSelect,
  disabled,
}: RecentLocationsProps) {
  if (locations.length === 0) return null;

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
        <Clock className="size-4" />
        <span>최근 검색</span>
      </div>
      <div className="flex flex-wrap gap-2">
        {locations.map((location) => (
          <Button
            key={`${location.name}-${location.country}-${location.lat}-${location.lon}`}
            variant="outline"
            size="sm"
            disabled={disabled}
            onClick={() => onSelect(location)}
          >
            {formatLocationLabel(location)}
          </Button>
        ))}
      </div>
    </div>
  );
}
