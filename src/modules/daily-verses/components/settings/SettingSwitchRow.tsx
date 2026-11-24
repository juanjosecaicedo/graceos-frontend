"use client";

import { Switch } from "@/components/ui/switch";
import { cn } from "cn";

interface Props {
  label: string;
  hint?: string;
  checked: boolean;
  disabled?: boolean;
  onCheckedChange: (value: boolean) => void;
}

export function SettingSwitchRow({ label, hint, checked, disabled, onCheckedChange }: Props) {
  return (
    <label
      className={cn(
        "flex items-center justify-between gap-3 rounded-lg border px-3 py-2",
        disabled && "opacity-60",
      )}
    >
      <span className="flex flex-col">
        <span className="text-sm">{label}</span>
        {hint && <span className="text-xs text-muted-foreground">{hint}</span>}
      </span>
      <Switch checked={checked} disabled={disabled} onCheckedChange={onCheckedChange} />
    </label>
  );
}
