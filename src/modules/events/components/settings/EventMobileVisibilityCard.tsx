"use client";

import { AlertTriangle, Smartphone } from "lucide-react";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { EventStatus } from "@/modules/events/types";

const ALL_EVENT_STATUSES: EventStatus[] = ["draft", "active", "inactive", "completed", "cancelled"];

const STATUS_OPTIONS: Array<{ value: EventStatus; labelKey: string; fallback: string; badgeColor: string }> = [
  { value: "draft", labelKey: "events.statuses.draft_label", fallback: "Borrador (Planeación)", badgeColor: "bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30" },
  { value: "active", labelKey: "events.statuses.active_label", fallback: "Confirmado (Activo)", badgeColor: "bg-blue-500/15 text-blue-700 dark:text-blue-400 border-blue-500/30" },
  { value: "inactive", labelKey: "events.statuses.inactive_label", fallback: "Inactivo", badgeColor: "bg-muted text-muted-foreground border-border" },
  { value: "completed", labelKey: "events.statuses.completed", fallback: "Completado", badgeColor: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30" },
  { value: "cancelled", labelKey: "events.statuses.cancelled", fallback: "Cancelado", badgeColor: "bg-rose-500/15 text-rose-700 dark:text-rose-400 border-rose-500/30" },
];

interface EventMobileVisibilityCardProps {
  visibleStatuses: EventStatus[];
  onChange: (statuses: EventStatus[]) => void;
  t: (key: string) => string;
}

export function EventMobileVisibilityCard({ visibleStatuses, onChange, t }: EventMobileVisibilityCardProps) {
  return (
    <div className="rounded-lg border p-4 shadow-2xs space-y-4">
      <div className="space-y-1">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Smartphone className="h-4 w-4 text-primary" />
            <Label className="text-base font-semibold">{t("events.settings.mobile_visibility_title")}</Label>
          </div>
          <div className="flex items-center gap-2">
            <Button type="button" variant="ghost" size="sm" className="h-7 text-xs text-muted-foreground hover:text-foreground" onClick={() => onChange(ALL_EVENT_STATUSES)}>
              {t("events.settings.mobile_visibility_select_all")}
            </Button>
            <Button type="button" variant="ghost" size="sm" className="h-7 text-xs text-muted-foreground hover:text-foreground" onClick={() => onChange([])}>
              {t("events.settings.mobile_visibility_clear_all")}
            </Button>
          </div>
        </div>
        <p className="text-sm text-muted-foreground">{t("events.settings.mobile_visibility_description")}</p>
      </div>

      {visibleStatuses.length === 0 && (
        <div className="flex items-center gap-2.5 p-3 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-700 dark:text-amber-400 text-xs font-medium">
          <AlertTriangle className="size-4 shrink-0 text-amber-600 dark:text-amber-400" />
          <span>{t("events.settings.mobile_visibility_disabled_notice")}</span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 pt-1">
        {STATUS_OPTIONS.map(({ value, labelKey, fallback, badgeColor }) => {
          const isChecked = visibleStatuses.includes(value);
          return (
            <label
              key={value}
              className={`flex items-center justify-between gap-3 p-3 rounded-lg border transition-all cursor-pointer ${
                isChecked ? "border-primary/50 bg-primary/5 shadow-2xs" : "border-border/60 bg-card/50 hover:bg-muted/40"
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Checkbox
                  checked={isChecked}
                  onCheckedChange={(checked) =>
                    onChange(checked ? [...visibleStatuses, value] : visibleStatuses.filter((s) => s !== value))
                  }
                />
                <span className="text-xs font-medium text-foreground">{t(labelKey) || fallback}</span>
              </div>
              <Badge variant="outline" className={`text-[10px] font-mono px-1.5 py-0 ${badgeColor}`}>
                {value}
              </Badge>
            </label>
          );
        })}
      </div>
    </div>
  );
}
