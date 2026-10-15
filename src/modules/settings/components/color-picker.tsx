"use client";

import { useRef } from "react";
import { Check, Pipette } from "lucide-react";
import { cn } from "cn";
import { useTranslation } from "@/context/i18n-context";

// Hoisted to module level — rendering-hoist-jsx
const PRESET_COLORS = [
  { name: "Amber", hex: "#bd4d19" },
  { name: "Blue", hex: "#0e44e0" },
  { name: "Cyan", hex: "#007593" },
  { name: "Emerald", hex: "#007a57" },
  { name: "Fuchsia", hex: "#aa00b3" },
  { name: "Green", hex: "#008236" },
  { name: "Indigo", hex: "#4329d1" },
  { name: "Lime", hex: "#97e73c" },
  { name: "Orange", hex: "#cd3517" },
  { name: "Pink", hex: "#c9005c" },
] as const;

interface ColorPickerProps {
  value: string;
  onChange: (hex: string) => void;
}

export function ColorPicker({ value, onChange }: ColorPickerProps) {
  const { t } = useTranslation();
  const customInputRef = useRef<HTMLInputElement>(null);
  const normalizedValue = value?.slice(0, 7).toLowerCase() ?? "#008236";
  const isPreset = PRESET_COLORS.some((c) => c.hex === normalizedValue);

  return (
    <div className="space-y-4">
      {/* Preset swatches */}
      <div
        role="radiogroup"
        aria-label={t("settings.color_picker.aria_label")}
        className="flex flex-wrap gap-3"
      >
        {PRESET_COLORS.map(({ name, hex }) => {
          const selected = normalizedValue === hex;
          return (
            <button
              key={hex}
              type="button"
              role="radio"
              aria-checked={selected}
              aria-label={name}
              title={name}
              onClick={() => onChange(hex)}
              className={cn(
                "relative flex h-10 w-10 items-center justify-center rounded-full transition-all duration-150",
                "focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-ring",
                selected
                  ? "ring-2 ring-offset-2 ring-foreground scale-110"
                  : "hover:scale-105 hover:ring-1 hover:ring-offset-1 hover:ring-foreground/40",
              )}
              style={{ backgroundColor: hex }}
            >
              {selected && (
                <Check
                  className="h-4 w-4 drop-shadow-sm"
                  style={{ color: getCheckColor(hex) }}
                  strokeWidth={3}
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Custom color input */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          aria-label={t("settings.color_picker.custom_button")}
          title={t("settings.color_picker.custom_label")}
          onClick={() => customInputRef.current?.click()}
          className={cn(
            "relative flex h-10 w-10 items-center justify-center rounded-full border-2 border-dashed transition-all duration-150",
            "focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-ring",
            !isPreset && value
              ? "ring-2 ring-offset-2 ring-foreground scale-110 border-solid"
              : "border-muted-foreground/40 hover:border-muted-foreground hover:scale-105",
          )}
          style={
            !isPreset && value
              ? { backgroundColor: normalizedValue }
              : undefined
          }
        >
          {!isPreset && value ? (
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
          <p className="text-sm font-medium">
            {t("settings.color_picker.custom_label")}
          </p>
          <p className="text-xs text-muted-foreground">
            {!isPreset && value
              ? normalizedValue
              : t("settings.color_picker.click_to_select")}
          </p>
        </div>
      </div>
    </div>
  );
}

function getCheckColor(hex: string): string {
  const clean = hex.replace("#", "").slice(0, 6);
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.5 ? "#1a1a1a" : "#ffffff";
}
