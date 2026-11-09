"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { QRSettings } from "@/modules/qr-codes/types";
import { useTranslation } from "@/context/i18n-context";
import { QrPresetsPicker } from "./qr-presets-picker";
import { QrGradientSettings } from "./qr-gradient-settings";

interface Props {
  settings: QRSettings;
  onChange: (s: QRSettings) => void;
}

export function QrDesignSettings({ settings, onChange }: Props) {
  const { t } = useTranslation();

  return (
    <div className="flex flex-col gap-5 pt-4">
      <QrPresetsPicker settings={settings} onChange={onChange} />

      <div className="grid grid-cols-2 gap-4">
        <div className="flex flex-col gap-2">
          <Label>{t("qr-codes.settings.code_color")}</Label>
          <div className="flex gap-2">
            <Input
              type="color"
              value={settings.fg_color}
              onChange={(e) => onChange({ ...settings, fg_color: e.target.value })}
              className="w-12 h-10 p-1 cursor-pointer"
            />
            <Input
              value={settings.fg_color}
              placeholder="#000000"
              onChange={(e) => onChange({ ...settings, fg_color: e.target.value })}
            />
          </div>
        </div>
        <div className="flex flex-col gap-2">
          <Label>{t("qr-codes.settings.background_color")}</Label>
          <div className="flex gap-2">
            <Input
              type="color"
              value={settings.bg_color}
              onChange={(e) => onChange({ ...settings, bg_color: e.target.value })}
              className="w-12 h-10 p-1 cursor-pointer"
            />
            <Input
              value={settings.bg_color}
              placeholder="#FFFFFF"
              onChange={(e) => onChange({ ...settings, bg_color: e.target.value })}
            />
          </div>
        </div>
      </div>

      <Separator />

      <div className="flex flex-col gap-3">
        <div className="flex items-center gap-2">
          <Switch
            id="has-gradient"
            checked={settings.has_gradient}
            onCheckedChange={(v) => onChange({ ...settings, has_gradient: v })}
          />
          <Label htmlFor="has-gradient" className="cursor-pointer">
            {t("qr-codes.settings.use_gradient")}
          </Label>
        </div>
        {settings.has_gradient && <QrGradientSettings settings={settings} onChange={onChange} />}
      </div>
    </div>
  );
}
