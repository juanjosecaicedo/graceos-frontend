"use client";

import { Controller, useFormContext } from "react-hook-form";
import { Card, CardContent } from "@/components/ui/card";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Textarea } from "@/components/ui/textarea";
import { useTranslation } from "@/context/i18n-context";
import { SongFormValues } from "../../../validations";
import { SongMetaFields } from "../song-meta-fields";
import { SongFolderPicker } from "./song-folder-picker";

export function SongDetailsTab({ churchId }: { churchId: number }) {
  const { t } = useTranslation();
  const { control } = useFormContext<SongFormValues>();

  return (
    <div className="grid gap-5 lg:grid-cols-[2fr_1fr]">
      <Card>
        <CardContent className="space-y-4 pt-6">
          <SongMetaFields control={control} />
        </CardContent>
      </Card>
      <Card>
        <CardContent className="space-y-4 pt-6">
          <Controller name="description" control={control} render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel>{t("worship.songs.editor.description")}</FieldLabel>
              <Textarea rows={5} placeholder={t("worship.songs.editor.description_placeholder")} {...field} />
              <FieldDescription>{t("worship.songs.editor.description_help")}</FieldDescription>
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )} />
          <Controller name="folder_ids" control={control} render={({ field }) => (
            <SongFolderPicker churchId={churchId} value={field.value} onChange={field.onChange} />
          )} />
        </CardContent>
      </Card>
    </div>
  );
}
