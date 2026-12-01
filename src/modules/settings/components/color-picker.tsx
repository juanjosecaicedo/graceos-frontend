"use client";

import { Check } from "lucide-react";
import { cn } from "cn";
import { useTranslation } from "@/context/i18n-context";
import { getCheckColor, PRESET_COLORS } from "./color-picker/colorUtils";
import { CustomColorControl } from "./color-picker/CustomColorControl";

interface ColorPickerProps {
  value: string;
  onChange: (hex: string) => void;
}

export function ColorPicker({ value, onChange }: ColorPickerProps) {
  const { t } = useTranslation();
  const normalizedValue = value?.slice(0, 7).toLowerCase() ?? "#008236";
  const isPreset = PRESET_COLORS.some((c) => c.hex === normalizedValue);

  return (
    <div className="space-y-4">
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

      <CustomColorControl
        value={value}
        normalizedValue={normalizedValue}
        isPreset={isPreset}
        onChange={onChange}
      />
    </div>
  );
}
