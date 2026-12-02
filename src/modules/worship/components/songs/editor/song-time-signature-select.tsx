"use client";

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useTranslation } from "@/context/i18n-context";
import { NO_TIME_SIGNATURE, TIME_SIGNATURES } from "../../../utils/time-signatures";

interface Props {
  value: string;
  onChange: (value: string) => void;
  invalid?: boolean;
}

/** Time signature picker; "" means none. A value saved before the list existed is kept as an option. */
export function SongTimeSignatureSelect({ value, onChange, invalid }: Props) {
  const { t } = useTranslation();
  const options: string[] = [...TIME_SIGNATURES];
  if (value && !options.includes(value)) options.push(value);

  return (
    <Select
      value={value || NO_TIME_SIGNATURE}
      onValueChange={(v) => onChange(v === NO_TIME_SIGNATURE ? "" : v)}
    >
      <SelectTrigger aria-invalid={invalid} aria-label={t("worship.songs.form.time_signature")}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={NO_TIME_SIGNATURE}>{t("common.none")}</SelectItem>
        {options.map((sig) => <SelectItem key={sig} value={sig}>{sig}</SelectItem>)}
      </SelectContent>
    </Select>
  );
}
