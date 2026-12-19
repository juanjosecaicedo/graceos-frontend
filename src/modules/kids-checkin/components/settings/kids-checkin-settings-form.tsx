"use client";

import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useTranslation } from "@/context/i18n-context";
import { KidsCheckinSettings } from "../../types";
import { KidsCheckinSettingsFormValues, createKidsCheckinSettingsSchema } from "../../validations/settings";
import { SettingsSwitch, SwitchName } from "./settings-switch";

const SECTIONS: { key: string; fields: SwitchName[] }[] = [
  { key: "security", fields: ["require_code", "show_pickup_photo", "leader_approves_unlisted", "notify_family_on_checkout"] },
  { key: "checkin", fields: ["allow_precheckin", "auto_assign_room", "block_when_full"] },
  { key: "labels", fields: ["print_allergy_on_label", "print_guardian_label", "send_digital_label"] },
];

interface Props {
  settings: KidsCheckinSettings;
  isPending: boolean;
  onSubmit: (values: KidsCheckinSettingsFormValues) => Promise<void>;
}

export function KidsCheckinSettingsForm({ settings, isPending, onSubmit }: Props) {
  const { t } = useTranslation();
  const schema = createKidsCheckinSettingsSchema(t);
  const form = useForm<KidsCheckinSettingsFormValues>({
    resolver: zodResolver(schema),
    defaultValues: schema.parse(settings),
  });

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="mx-auto max-w-3xl space-y-6">
      {SECTIONS.map(({ key, fields }) => (
        <Card key={key}>
          <CardHeader>
            <CardTitle className="text-base">{t(`kids_checkin.settings.sections.${key}.title`)}</CardTitle>
            <CardDescription>{t(`kids_checkin.settings.sections.${key}.description`)}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {fields.map((name) => <SettingsSwitch key={name} control={form.control} name={name} />)}
            {key === "checkin" && (
              <Controller
                control={form.control}
                name="open_minutes_before"
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="open_minutes_before">{t("kids_checkin.settings.fields.open_minutes_before.label")}</FieldLabel>
                    <Input
                      id="open_minutes_before" type="number" min={0} max={240} className="w-32" value={Number.isNaN(field.value) ? "" : field.value}
                      onChange={(e) => field.onChange(e.target.value === "" ? Number.NaN : Number(e.target.value))}
                    />
                    <FieldDescription>{t("kids_checkin.settings.fields.open_minutes_before.description")}</FieldDescription>
                    {fieldState.error && <FieldError errors={[fieldState.error]} />}
                  </Field>
                )}
              />
            )}
          </CardContent>
        </Card>
      ))}
      <div className="flex justify-end">
        <Button type="submit" disabled={isPending}>{t("kids_checkin.settings.save")}</Button>
      </div>
    </form>
  );
}
