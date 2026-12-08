"use client";

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { useTranslation } from "@/context/i18n-context";

interface ChurchResource {
  id: string;
  attributes: {
    name: string;
  };
}

interface Props {
  churches: ChurchResource[];
  ownerChurchId: string | null;
  onSelectChurch: (id: string) => void;
}

/** Owner church of the upload, prefilled with the active church. */
export function UploadChurchSelector({ churches, ownerChurchId, onSelectChurch }: Props) {
  const { t } = useTranslation();

  return (
    <Field data-invalid={!ownerChurchId}>
      <FieldLabel htmlFor="upload-owner-church">{t("storage_manager.owner_col")}</FieldLabel>
      <Select value={ownerChurchId ?? undefined} onValueChange={onSelectChurch}>
        <SelectTrigger id="upload-owner-church" className="w-full" aria-invalid={!ownerChurchId}>
          <SelectValue placeholder={t("storage_manager.select_church")} />
        </SelectTrigger>
        <SelectContent>
          {churches.map((church) => (
            <SelectItem key={church.id} value={church.id}>
              {church.attributes.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <FieldDescription>
        {ownerChurchId ? t("storage_manager.owner_hint") : t("storage_manager.select_church_warning")}
      </FieldDescription>
    </Field>
  );
}
