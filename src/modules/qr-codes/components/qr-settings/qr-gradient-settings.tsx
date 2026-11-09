"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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

export function QrGradientSettings({ settings, onChange }: Props) {
  const { t } = useTranslation();

  return (
    <div className="flex flex-col gap-4 pl-4 border-l-2 border-primary/30">
      <div className="grid grid-cols-2 gap-4">
        <div className="flex flex-col gap-2">
          <Label>{t("qr-codes.settings.gradient_start")}</Label>
          <Input
            type="color"
            value={settings.gradient_start_color}
            onChange={(e) => onChange({ ...settings, gradient_start_color: e.target.value })}
            className="w-full h-10 p-1 cursor-pointer"
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label>{t("qr-codes.settings.gradient_end")}</Label>
          <Input
            type="color"
            value={settings.gradient_end_color}
            onChange={(e) => onChange({ ...settings, gradient_end_color: e.target.value })}
            className="w-full h-10 p-1 cursor-pointer"
          />
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <Label>{t("qr-codes.settings.gradient_direction")}</Label>
        <Select
          value={settings.gradient_direction}
          onValueChange={(v) => onChange({ ...settings, gradient_direction: v })}
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="to-right">{t("qr-codes.settings.direction_horizontal")}</SelectItem>
            <SelectItem value="to-bottom">{t("qr-codes.settings.direction_vertical")}</SelectItem>
            <SelectItem value="diagonal">{t("qr-codes.settings.direction_diagonal")}</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}

