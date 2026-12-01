"use client";

import { Control, Controller } from "react-hook-form";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useTranslation } from "@/context/i18n-context";
import { ALL_WORSHIP_KEYS } from "../../utils/chordpro";

export interface SongFormValues {
  title: string;
  artist?: string | null;
  default_key: string;
  visibility: "private" | "shared";
  tempo?: string | number | null;
  time_signature?: string | null;
  themes_text?: string;
  ccli_number?: string | null;
  copyright?: string | null;
  content?: string | null;
}

export function SongMetaFields({ control }: { control: Control<SongFormValues> }) {
  const { t } = useTranslation();

  return (
    <>
      <Controller name="title" control={control} render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid}>
          <FieldLabel>{t("worship.songs.columns.title")}</FieldLabel>
          <Input {...field} />
          {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
        </Field>
      )} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Controller name="artist" control={control} render={({ field }) => (
          <Field><FieldLabel>{t("worship.songs.form.artist")}</FieldLabel><Input {...field} value={field.value ?? ""} /></Field>
        )} />
        <Controller name="default_key" control={control} render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel>{t("worship.songs.columns.key")}</FieldLabel>
            <Select value={field.value} onValueChange={field.onChange}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>{ALL_WORSHIP_KEYS.map((k) => <SelectItem key={k} value={k}>{k}</SelectItem>)}</SelectContent>
            </Select>
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )} />
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <Controller name="tempo" control={control} render={({ field }) => (
          <Field><FieldLabel>{t("worship.songs.form.tempo")}</FieldLabel><Input type="number" min={1} max={500} {...field} value={field.value ?? ""} /></Field>
        )} />
        <Controller name="time_signature" control={control} render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel>{t("worship.songs.form.time_signature")}</FieldLabel>
            <Input placeholder="4/4" {...field} value={field.value ?? ""} />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )} />
        <Controller name="visibility" control={control} render={({ field }) => (
          <Field>
            <FieldLabel>{t("worship.songs.columns.visibility")}</FieldLabel>
            <Select value={field.value} onValueChange={field.onChange}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="private">{t("worship.songs.visibility.private")}</SelectItem>
                <SelectItem value="shared">{t("worship.songs.visibility.shared")}</SelectItem>
              </SelectContent>
            </Select>
          </Field>
        )} />
      </div>
      <Controller name="themes_text" control={control} render={({ field }) => (
        <Field><FieldLabel>{t("worship.songs.form.themes")}</FieldLabel><Input placeholder={t("worship.songs.form.themes_placeholder")} {...field} value={field.value ?? ""} /></Field>
      )} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Controller name="ccli_number" control={control} render={({ field }) => (
          <Field><FieldLabel>CCLI</FieldLabel><Input {...field} value={field.value ?? ""} /></Field>
        )} />
        <Controller name="copyright" control={control} render={({ field }) => (
          <Field><FieldLabel>{t("worship.songs.form.copyright")}</FieldLabel><Input {...field} value={field.value ?? ""} /></Field>
        )} />
      </div>
    </>
  );
}
