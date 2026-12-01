"use client";

import { useRef } from "react";
import { Check, Pipette } from "lucide-react";
import { cn } from "cn";
import { useTranslation } from "@/context/i18n-context";
import { getCheckColor } from "./colorUtils";

interface CustomColorControlProps {
  value: string;
  normalizedValue: string;
  isPreset: boolean;
  onChange: (hex: string) => void;
}

export function CustomColorControl({
  value,
  normalizedValue,
  isPreset,
  onChange,
}: CustomColorControlProps) {
  const { t } = useTranslation();
  const customInputRef = useRef<HTMLInputElement>(null);
  const isCustomActive = !isPreset && Boolean(value);

  return (
    <div className="flex items-center gap-3">
      <button
        type="button"
        aria-label={t("settings.color_picker.custom_button")}
        title={t("settings.color_picker.custom_label")}
        onClick={() => customInputRef.current?.click()}
        className={cn(
          "relative flex h-10 w-10 items-center justify-center rounded-full border-2 border-dashed transition-all duration-150",
          "focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-ring",
          isCustomActive
            ? "ring-2 ring-offset-2 ring-foreground scale-110 border-solid"
            : "border-muted-foreground/40 hover:border-muted-foreground hover:scale-105",
        )}
        style={isCustomActive ? { backgroundColor: normalizedValue } : undefined}
      >
        {isCustomActive ? (
          <Check
            className="h-4 w-4 drop-shadow-sm"
            style={{ color: getCheckColor(normalizedValue) }}
            strokeWidth={3}
          />
        ) : (
          <Pipette className="h-4 w-4 text-muted-foreground" />
        )}
      </button>

      <input
        ref={customInputRef}
        type="color"
        aria-label={t("settings.color_picker.custom_button")}
        value={normalizedValue}
        onChange={(e) => onChange(e.target.value)}
        className="sr-only"
        tabIndex={-1}
      />

      <div className="space-y-0.5">
        <p className="text-sm font-medium">{t("settings.color_picker.custom_label")}</p>
        <p className="text-xs text-muted-foreground">
          {isCustomActive ? normalizedValue : t("settings.color_picker.click_to_select")}
        </p>
      </div>
    </div>
  );
}
