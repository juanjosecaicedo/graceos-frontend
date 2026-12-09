"use client";

import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

interface Props {
  value: boolean;
  onChange: (value: boolean) => void;
  allLabel: string;
  onlyLabel: string;
  ariaLabel: string;
}

/** Segmented "all / only these" switch used by the teams list and the roster. */
export function TeamLeaderFilter({ value, onChange, allLabel, onlyLabel, ariaLabel }: Props) {
  return (
    <ToggleGroup
      type="single"
      variant="outline"
      size="sm"
      aria-label={ariaLabel}
      value={value ? "only" : "all"}
      onValueChange={(v) => { if (v) onChange(v === "only"); }}
    >
      <ToggleGroupItem value="all">{allLabel}</ToggleGroupItem>
      <ToggleGroupItem value="only">{onlyLabel}</ToggleGroupItem>
    </ToggleGroup>
  );
}
