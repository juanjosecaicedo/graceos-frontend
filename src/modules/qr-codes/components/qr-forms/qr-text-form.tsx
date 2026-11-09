"use client";

import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useTranslation } from "@/context/i18n-context";

interface Props {
  text: string;
  onChange: (t: string) => void;
}

export function QrTextForm({ text, onChange }: Props) {
  const { t } = useTranslation();

  return (
    <div className="flex flex-col gap-2">
      <Label>{t("qr-codes.form.text_to_encode")}</Label>
      <Textarea
        placeholder={t("qr-codes.form.text_placeholder")}
        value={text}
        onChange={(e) => onChange(e.target.value)}
        rows={4}
      />
    </div>
  );
}

