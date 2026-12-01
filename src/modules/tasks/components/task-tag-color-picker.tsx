"use client";

import React from "react";
import { Label } from "@/components/ui/label";
import { Check } from "lucide-react";
import { useTranslation } from "@/context/i18n-context";
import { cn } from "cn";
import { COLOR_PALETTE } from "./task-tag-constants";

interface TaskTagColorPickerProps {
  color: string;
  setColor: (color: string) => void;
  name: string;
}

export function TaskTagColorPicker({
  color,
  setColor,
  name,
}: TaskTagColorPickerProps) {
  const { t } = useTranslation();

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <Label className="text-xs font-medium">{t("tasks.tags.color_label")}</Label>
        <div className="flex items-center gap-1.5">
          <span className="text-[11px] text-muted-foreground">{t("tasks.tags.preview")}:</span>
          <span
            className="inline-flex items-center rounded-md px-2.5 py-0.5 text-xs font-medium border transition-colors shadow-2xs"
            style={{ backgroundColor: `${color}18`, color: color, borderColor: `${color}35` }}
          >
            {name.trim() || t("tasks.general.uncategorized")}
          </span>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 items-center p-2 rounded-lg bg-background border border-border/50">
        {COLOR_PALETTE.map((c) => {
          const isSelected = color.toLowerCase() === c.toLowerCase();
          return (
            <button
              key={c}
              type="button"
              onClick={() => setColor(c)}
              className={cn(
                "size-7 rounded-full flex items-center justify-center transition-all duration-150 hover:scale-110 shadow-2xs cursor-pointer",
                isSelected ? "ring-2 ring-primary ring-offset-2 scale-105" : "opacity-85 hover:opacity-100"
              )}
              style={{ backgroundColor: c }}
            >
              {isSelected && <Check className="size-3.5 text-white stroke-[2.5]" />}
            </button>
          );
        })}
      </div>
    </div>
  );
}

