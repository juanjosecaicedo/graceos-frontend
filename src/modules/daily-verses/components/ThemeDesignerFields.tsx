"use client";

import { AlertTriangle, CheckCircle2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useTranslation } from "@/context/i18n-context";
import type { DailyVerseColorPreset, DailyVerseContrastEnforcement } from "../types";
import { evaluateThemeContrast } from "../utils/contrast";

interface ThemeValues {
  theme_background_type: "solid" | "gradient";
  theme_background_color: string;
  theme_background_gradient_end?: string | null;
  theme_text_color: string;
  theme_font: string;
  theme_alignment: "left" | "center" | "right";
}

interface Props {
  values: ThemeValues;
  presets: DailyVerseColorPreset[];
  allowedFonts: string[];
  contrastMinRatio: number;
  contrastEnforcement: DailyVerseContrastEnforcement;
  error?: string;
  onChange: (patch: Partial<ThemeValues>) => void;
}

export function ThemeDesignerFields({
  values,
  presets,
  allowedFonts,
  contrastMinRatio,
  contrastEnforcement,
  error,
  onChange,
}: Props) {
  const { t } = useTranslation();

  const contrast = evaluateThemeContrast({
    textColor: values.theme_text_color,
    backgroundColor: values.theme_background_color,
    backgroundType: values.theme_background_type,
    gradientEndColor: values.theme_background_gradient_end,
    minRatio: contrastMinRatio,
  });

  return (
    <div className="space-y-4">
      {presets.length > 0 && (
        <div className="space-y-2">
          <FieldLabel>{t("daily_verse.theme.presets")}</FieldLabel>
          <div className="flex flex-wrap gap-2">
            {presets.map((preset) => (
              <button
                key={preset.name}
                type="button"
                onClick={() =>
                  onChange({
                    theme_background_type: preset.gradient_end ? "gradient" : "solid",
                    theme_background_color: preset.background,
                    theme_background_gradient_end: preset.gradient_end ?? null,
                    theme_text_color: preset.text,
                  })
                }
                style={{
                  background: preset.gradient_end
                    ? `linear-gradient(135deg, ${preset.background}, ${preset.gradient_end})`
                    : preset.background,
                  color: preset.text,
                }}
                className="px-3 py-1.5 rounded-lg text-xs font-medium border border-black/15 shadow-xs hover:scale-105 transition-transform cursor-pointer"
              >
                {preset.name}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Field>
          <FieldLabel>{t("daily_verse.theme.background_type")}</FieldLabel>
          <Select
            value={values.theme_background_type}
            onValueChange={(val) =>
              onChange({
                theme_background_type: val as "solid" | "gradient",
                theme_background_gradient_end:
                  val === "gradient"
                    ? values.theme_background_gradient_end || "#1D4ED8"
                    : null,
              })
            }
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="solid">{t("daily_verse.theme.solid")}</SelectItem>
              <SelectItem value="gradient">{t("daily_verse.theme.gradient")}</SelectItem>
            </SelectContent>
          </Select>
        </Field>

        <Field>
          <FieldLabel>{t("daily_verse.theme.font")}</FieldLabel>
          <Select
            value={values.theme_font}
            onValueChange={(val) => onChange({ theme_font: val })}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {allowedFonts.map((f) => (
                <SelectItem key={f} value={f}>
                  {t(`daily_verse.theme.fonts.${f}`) || f}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>

        <Field>
          <FieldLabel>{t("daily_verse.theme.alignment")}</FieldLabel>
          <Select
            value={values.theme_alignment}
            onValueChange={(val) =>
              onChange({ theme_alignment: val as "left" | "center" | "right" })
            }
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="left">{t("daily_verse.theme.align_left")}</SelectItem>
              <SelectItem value="center">{t("daily_verse.theme.align_center")}</SelectItem>
              <SelectItem value="right">{t("daily_verse.theme.align_right")}</SelectItem>
            </SelectContent>
          </Select>
        </Field>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Field>
          <FieldLabel>{t("daily_verse.theme.background_color")}</FieldLabel>
          <div className="flex gap-2">
            <Input
              type="color"
              value={values.theme_background_color}
              onChange={(e) => onChange({ theme_background_color: e.target.value })}
              className="w-12 p-1 h-9"
            />
            <Input
              value={values.theme_background_color}
              onChange={(e) => onChange({ theme_background_color: e.target.value })}
            />
          </div>
        </Field>

        {values.theme_background_type === "gradient" && (
          <Field>
            <FieldLabel>{t("daily_verse.theme.gradient_end")}</FieldLabel>
            <div className="flex gap-2">
              <Input
                type="color"
                value={values.theme_background_gradient_end || "#1D4ED8"}
                onChange={(e) =>
                  onChange({ theme_background_gradient_end: e.target.value })
                }
                className="w-12 p-1 h-9"
              />
              <Input
                value={values.theme_background_gradient_end || "#1D4ED8"}
                onChange={(e) =>
                  onChange({ theme_background_gradient_end: e.target.value })
                }
              />
            </div>
          </Field>
        )}

        <Field>
          <FieldLabel>{t("daily_verse.theme.text_color")}</FieldLabel>
          <div className="flex gap-2">
            <Input
              type="color"
              value={values.theme_text_color}
              onChange={(e) => onChange({ theme_text_color: e.target.value })}
              className="w-12 p-1 h-9"
            />
            <Input
              value={values.theme_text_color}
              onChange={(e) => onChange({ theme_text_color: e.target.value })}
            />
          </div>
        </Field>
      </div>

      <div className="flex flex-wrap items-center gap-2 text-xs">
        {contrast.meetsWcagAa ? (
          <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200 gap-1">
            <CheckCircle2 className="size-3.5" />
            {t("daily_verse.theme.contrast_ok", {
              ratio: contrast.ratio ?? "-",
              min: contrastMinRatio,
            })}
          </Badge>
        ) : (
          <Badge
            variant="outline"
            className={
              contrastEnforcement === "block"
                ? "bg-red-50 text-red-700 border-red-200 gap-1"
                : "bg-amber-50 text-amber-800 border-amber-200 gap-1"
            }
          >
            <AlertTriangle className="size-3.5" />
            {t("daily_verse.theme.contrast_low", {
              ratio: contrast.ratio ?? "-",
              min: contrastMinRatio,
            })}
          </Badge>
        )}
      </div>

      {error && <p className="text-sm text-destructive">{error}</p>}
    </div>
  );
}

