"use client";

import type { ReactNode } from "react";
import { Label } from "@/components/ui/label";

interface Props {
  id: string;
  label: string;
  description: string;
  children: ReactNode;
}

/** A setting with its explanation on the left and its control on the right. */
export function ChallengeSettingRow({ id, label, description, children }: Props) {
  return (
    <div className="flex flex-col gap-3 rounded-lg border p-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-col gap-0.5">
        <Label htmlFor={id} className="text-sm font-semibold">{label}</Label>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  );
}
