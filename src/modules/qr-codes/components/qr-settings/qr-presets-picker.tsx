"use client";

import { Label } from "@/components/ui/label";
import { Palette } from "lucide-react";
import { cn } from "cn";
import { QRSettings } from "@/modules/qr-codes/types";
import { useTranslation } from "@/context/i18n-context";

interface Props {
  settings: QRSettings;
  onChange: (s: QRSettings) => void;
}

export function QrPresetsPicker({ settings, onChange }: Props) {
  const { t } = useTranslation();

  const presets = [
    { name: t("qr-codes.presets.classic"), fg: "#000000", bg: "#FFFFFF" },
    { name: t("qr-codes.presets.church_blue"), fg: "#1E40AF", bg: "#FFFFFF" },
    { name: t("qr-codes.presets.emerald"), fg: "#047857", bg: "#FFFFFF" },
    { name: t("qr-codes.presets.purple"), fg: "#6D28D9", bg: "#FFFFFF" },
    { name: t("qr-codes.presets.dark"), fg: "#F3F4F6", bg: "#111827" },
  ];

  return (
    <div className="flex flex-col gap-2">
      <Label className="text-xs font-semibold text-muted-foreground flex items-center gap-1.5">
        <Palette className="size-3.5" />
        <span>{t("qr-codes.settings.palette")}</span>
      </Label>
      <div className="flex flex-wrap gap-2">
        {presets.map((p) => {
          const isSel = settings.fg_color === p.fg && settings.bg_color === p.bg;
          return (
            <button
              key={p.name}
              type="button"
              onClick={() => onChange({ ...settings, fg_color: p.fg, bg_color: p.bg })}
              className={cn(
                "flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-medium transition-all cursor-pointer",
                isSel ? "border-primary bg-primary/10 shadow-2xs text-primary" : "border-border/60 bg-card hover:bg-muted/50 text-muted-foreground"
              )}
            >
              <span className="size-3.5 rounded-full border border-black/10 shrink-0" style={{ backgroundColor: p.fg }} />
              <span>{p.name}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

