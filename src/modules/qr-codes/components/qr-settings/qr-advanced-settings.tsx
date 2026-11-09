"use client";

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

export function QrAdvancedSettings({ settings, onChange }: Props) {
  const { t } = useTranslation();

  return (
    <div className="flex flex-col gap-4 pt-4">
      <div className="flex flex-col gap-2">
        <Label>{t("qr-codes.settings.dot_style")}</Label>
        <Select
          value={settings.dot_style}
          onValueChange={(v) => onChange({ ...settings, dot_style: v })}
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="square">{t("qr-codes.settings.square")}</SelectItem>
            <SelectItem value="rounded">{t("qr-codes.settings.rounded")}</SelectItem>
            <SelectItem value="dots">{t("qr-codes.settings.dots")}</SelectItem>
            <SelectItem value="classy">{t("qr-codes.settings.classy")}</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="flex flex-col gap-2">
        <Label>{t("qr-codes.settings.corner_style")}</Label>
        <Select
          value={settings.corner_style}
          onValueChange={(v) => onChange({ ...settings, corner_style: v })}
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="square">{t("qr-codes.settings.corner_square")}</SelectItem>
            <SelectItem value="rounded">{t("qr-codes.settings.corner_rounded")}</SelectItem>
            <SelectItem value="extra-rounded">{t("qr-codes.settings.corner_extra_rounded")}</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}

