"use client";

import type { ReactNode } from "react";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

interface EventSettingSwitchRowProps {
  icon: ReactNode;
  label: string;
  description: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
}

export function EventSettingSwitchRow({
  icon,
  label,
  description,
  checked,
  onCheckedChange,
}: EventSettingSwitchRowProps) {
  return (
    <div className="flex flex-row items-center justify-between rounded-lg border p-4 shadow-2xs">
      <div className="space-y-0.5">
        <div className="flex items-center gap-2">
          {icon}
          <Label className="text-base font-semibold">{label}</Label>
        </div>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
      <Switch checked={checked} onCheckedChange={onCheckedChange} />
    </div>
  );
}
