"use client";

import type { ReactNode } from "react";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

interface Props {
  id: string;
  title: string;
  description: string;
  enabled: boolean;
  onEnabledChange: (enabled: boolean) => void;
  children: ReactNode;
}

/** A game rule group (streak, missions, leagues, cells) that can be turned off whole. */
export function GameSettingsSection({ id, title, description, enabled, onEnabledChange, children }: Props) {
  return (
    <section className="flex flex-col gap-4 rounded-lg border p-4" aria-labelledby={`${id}-title`}>
      <div className="flex items-start justify-between gap-4">
        <div className="flex flex-col gap-0.5">
          <Label id={`${id}-title`} htmlFor={id} className="text-base font-semibold">{title}</Label>
          <p className="text-sm text-muted-foreground">{description}</p>
        </div>
        <Switch id={id} checked={enabled} onCheckedChange={onEnabledChange} />
      </div>
      {enabled && <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{children}</div>}
    </section>
  );
}
