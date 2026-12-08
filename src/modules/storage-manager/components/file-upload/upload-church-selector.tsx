"use client";

import ChurchComboboxField from "@/components/church-field";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { useTranslation } from "@/context/i18n-context";

interface Props {
  ownerChurchId: number | null;
  onSelectChurch: (id: number | null) => void;
}

const FIELD_ID = "upload-owner-church";

/**
 * Owner church of the upload. Uses the shared church combobox (search + infinite
 * scroll), so every church is reachable, and it starts on the active church.
 */
export function UploadChurchSelector({ ownerChurchId, onSelectChurch }: Props) {
  const { t } = useTranslation();

  return (
    <Field data-invalid={!ownerChurchId}>
      <FieldLabel htmlFor={FIELD_ID}>{t("storage_manager.owner_col")}</FieldLabel>
      <ChurchComboboxField
        type="openField"
        id={FIELD_ID}
        value={ownerChurchId}
        onChange={(id) => onSelectChurch(id ?? null)}
        placeholder={t("storage_manager.select_church")}
        emptyMessage={t("forms.church_field.empty_message")}
        aria-invalid={!ownerChurchId}
        className="w-full"
      />
      <FieldDescription>
        {ownerChurchId ? t("storage_manager.owner_hint") : t("storage_manager.select_church_warning")}
      </FieldDescription>
    </Field>
  );
}
