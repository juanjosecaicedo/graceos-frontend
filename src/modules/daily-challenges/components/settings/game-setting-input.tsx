"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface Props {
  id: string;
  label: string;
  hint: string;
  value: number | string;
  type?: "number" | "text";
  min?: number;
  max?: number;
  wide?: boolean;
  onChange: (value: string) => void;
}

/** A labelled field of a game rule with its short explanation. */
export function GameSettingInput({ id, label, hint, value, type = "number", min, max, wide, onChange }: Props) {
  return (
    <div className={wide ? "flex flex-col gap-1.5 sm:col-span-2 lg:col-span-3" : "flex flex-col gap-1.5"}>
      <Label htmlFor={id}>{label}</Label>
      <Input id={id} type={type} min={min} max={max} value={value} onChange={(e) => onChange(e.target.value)} />
      <p className="text-xs text-muted-foreground">{hint}</p>
    </div>
  );
}
