"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { UrlData } from "../../types/qr-form-data";
import { useTranslation } from "@/context/i18n-context";

interface Props {
  data: UrlData;
  onChange: (d: UrlData) => void;
}

export function QrUrlForm({ data, onChange }: Props) {
  const { t } = useTranslation();

  return (
    <div className="flex flex-col gap-2">
      <Label>{t("qr-codes.form.website_url")}</Label>
      <Input
        type="url"
        placeholder={t("qr-codes.form.website_url_placeholder")}
        value={data.url}
        onChange={(e) => onChange({ url: e.target.value })}
      />
    </div>
  );
}

