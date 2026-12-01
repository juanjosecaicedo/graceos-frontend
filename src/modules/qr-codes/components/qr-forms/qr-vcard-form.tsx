"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { PhoneInput } from "@/components/ui/phone-input";
import { VcardData } from "../../types/qr-form-data";
import { useTranslation } from "@/context/i18n-context";

interface Props {
  data: VcardData;
  onChange: (d: VcardData) => void;
}

export function QrVcardForm({ data, onChange }: Props) {
  const { t } = useTranslation();

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="flex flex-col gap-2">
          <Label>{t("qr-codes.form.first_name")}</Label>
          <Input
            placeholder={t("qr-codes.form.first_name_placeholder")}
            value={data.first_name}
            onChange={(e) => onChange({ ...data, first_name: e.target.value })}
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label>{t("qr-codes.form.last_name")}</Label>
          <Input
            placeholder={t("qr-codes.form.last_name_placeholder")}
            value={data.last_name}
            onChange={(e) => onChange({ ...data, last_name: e.target.value })}
          />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="flex flex-col gap-2">
          <Label>{t("qr-codes.form.organization")}</Label>
          <Input
            placeholder={t("qr-codes.form.organization_placeholder")}
            value={data.organization}
            onChange={(e) => onChange({ ...data, organization: e.target.value })}
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label>{t("qr-codes.form.role")}</Label>
          <Input
            placeholder={t("qr-codes.form.role_placeholder")}
            value={data.title}
            onChange={(e) => onChange({ ...data, title: e.target.value })}
          />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="flex flex-col gap-2">
          <Label>{t("qr-codes.form.phone")}</Label>
          <PhoneInput
            defaultCountry="CO"
            placeholder={t("qr-codes.form.phone_placeholder")}
            value={data.phone}
            onChange={(val) => onChange({ ...data, phone: val || "" })}
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label>{t("qr-codes.form.email")}</Label>
          <Input
            type="email"
            placeholder={t("qr-codes.form.email_contact_placeholder")}
            value={data.email}
            onChange={(e) => onChange({ ...data, email: e.target.value })}
          />
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <Label>{t("qr-codes.form.website")}</Label>
        <Input
          type="url"
          placeholder={t("qr-codes.form.website_placeholder")}
          value={data.website}
          onChange={(e) => onChange({ ...data, website: e.target.value })}
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label>{t("qr-codes.form.address")}</Label>
        <Textarea
          placeholder={t("qr-codes.form.address_placeholder")}
          value={data.address}
          onChange={(e) => onChange({ ...data, address: e.target.value })}
          rows={2}
        />
      </div>
    </div>
  );
}

