"use client";

import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { QRSettings } from "@/modules/qr-codes/types";
import { useTranslation } from "@/context/i18n-context";

interface Props {
  settings: QRSettings;
  onChange: (s: QRSettings) => void;
}

export function QrBasicSettings({ settings, onChange }: Props) {
  const { t } = useTranslation();

  return (
    <div className="flex flex-col gap-4 pt-4">
      <div className="flex flex-col gap-2">
        <div className="flex justify-between items-center text-xs">
          <Label>{t("qr-codes.settings.size")}</Label>
          <span className="font-mono text-muted-foreground">{settings.size}px</span>
        </div>
        <Slider
          value={[settings.size]}
          onValueChange={([v]) => onChange({ ...settings, size: v })}
          min={100}
          max={1000}
          step={10}
        />
      </div>

      <div className="flex flex-col gap-2">
        <Label>{t("qr-codes.settings.error_correction")}</Label>
        <Select
          value={settings.error_level}
          onValueChange={(v) => onChange({ ...settings, error_level: v })}
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="L">{t("qr-codes.settings.error_low")}</SelectItem>
            <SelectItem value="M">{t("qr-codes.settings.error_medium")}</SelectItem>
            <SelectItem value="Q">{t("qr-codes.settings.error_high")}</SelectItem>
            <SelectItem value="H">{t("qr-codes.settings.error_very_high")}</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="flex flex-col gap-2">
        <div className="flex justify-between items-center text-xs">
          <Label>{t("qr-codes.settings.margin")}</Label>
          <span className="font-mono text-muted-foreground">{settings.margin}px</span>
        </div>
        <Slider
          value={[settings.margin]}
          onValueChange={([v]) => onChange({ ...settings, margin: v })}
          min={0}
          max={10}
          step={1}
        />
      </div>
    </div>
  );
}

