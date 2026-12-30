"use client";

import { Button } from "@/components/ui/button";

/** Mutually exclusive filters, each with how many it lists. */
export function FilterButtons<T extends string>({ label, options, value, onChange }: {
  label: string;
  options: { value: T; label: string; count?: number }[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {options.map((option) => (
        <Button
          key={option.value}
          type="button"
          variant="outline"
          aria-pressed={value === option.value}
          className="h-11 aria-pressed:border-primary aria-pressed:bg-primary/10 sm:h-10 dark:aria-pressed:border-green-400 dark:aria-pressed:bg-primary/40"
          onClick={() => onChange(option.value)}
        >
          {option.label}
          {option.count !== undefined && <span className="text-muted-foreground tabular-nums">{option.count}</span>}
        </Button>
      ))}
    </div>
  );
}
