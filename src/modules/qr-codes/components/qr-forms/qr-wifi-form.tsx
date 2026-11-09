"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { WifiData } from "../../types/qr-form-data";
import { useTranslation } from "@/context/i18n-context";

interface Props {
  data: WifiData;
  onChange: (d: WifiData) => void;
}

export function QrWifiForm({ data, onChange }: Props) {
  const { t } = useTranslation();

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <Label>{t("qr-codes.form.wifi_name")}</Label>
        <Input
          placeholder={t("qr-codes.form.wifi_name_placeholder")}
          value={data.ssid}
          onChange={(e) => onChange({ ...data, ssid: e.target.value })}
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label>{t("qr-codes.form.wifi_password")}</Label>
        <Input
          type="password"
          placeholder={t("qr-codes.form.wifi_password_placeholder")}
          value={data.password}
          onChange={(e) => onChange({ ...data, password: e.target.value })}
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label>{t("qr-codes.form.wifi_security")}</Label>
        <Select
          value={data.security}
          onValueChange={(v) => onChange({ ...data, security: v })}
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="WPA">WPA/WPA2</SelectItem>
            <SelectItem value="WEP">WEP</SelectItem>
            <SelectItem value="nopass">{t("qr-codes.form.no_password")}</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="flex items-center gap-2 pt-1">
        <Switch
          id="hidden-wifi"
          checked={data.hidden}
          onCheckedChange={(v) => onChange({ ...data, hidden: v })}
        />
        <Label htmlFor="hidden-wifi" className="cursor-pointer">
          {t("qr-codes.form.hidden_network")}
        </Label>
      </div>
    </div>
  );
}

