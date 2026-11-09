"use client";

import { Label } from "@/components/ui/label";
import { PhoneInput } from "@/components/ui/phone-input";
import { PhoneData } from "../../types/qr-form-data";
import { useTranslation } from "@/context/i18n-context";

interface Props {
  data: PhoneData;
  onChange: (d: PhoneData) => void;
}

export function QrPhoneForm({ data, onChange }: Props) {
  const { t } = useTranslation();

  return (
    <div className="flex flex-col gap-2">
      <Label>{t("qr-codes.form.phone")}</Label>
      <PhoneInput
        defaultCountry="CO"
        placeholder={t("qr-codes.form.phone_placeholder")}
        value={data.phone}
        onChange={(val) => onChange({ phone: val || "" })}
      />
    </div>
  );
}

