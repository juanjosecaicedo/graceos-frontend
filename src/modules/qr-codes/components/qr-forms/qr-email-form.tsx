"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { EmailData } from "../../types/qr-form-data";
import { useTranslation } from "@/context/i18n-context";

interface Props {
  data: EmailData;
  onChange: (d: EmailData) => void;
}

export function QrEmailForm({ data, onChange }: Props) {
  const { t } = useTranslation();

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <Label>{t("qr-codes.form.email")}</Label>
        <Input
          type="email"
          placeholder={t("qr-codes.form.email_placeholder")}
          value={data.email}
          onChange={(e) => onChange({ ...data, email: e.target.value })}
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label>{t("qr-codes.form.subject_optional")}</Label>
        <Input
          placeholder={t("qr-codes.form.subject_placeholder")}
          value={data.subject}
          onChange={(e) => onChange({ ...data, subject: e.target.value })}
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label>{t("qr-codes.form.message_optional")}</Label>
        <Textarea
          placeholder={t("qr-codes.form.message_placeholder")}
          value={data.body}
          onChange={(e) => onChange({ ...data, body: e.target.value })}
          rows={3}
        />
      </div>
    </div>
  );
}

