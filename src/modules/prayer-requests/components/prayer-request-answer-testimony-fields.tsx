"use client";

import { Control, Controller, useWatch } from "react-hook-form";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldContent, FieldDescription, FieldLabel } from "@/components/ui/field";
import { Switch } from "@/components/ui/switch";
import { useTranslation } from "@/context/i18n-context";
import { AnswerPrayerRequestFormValues } from "../validations";

/** "Share as testimony" switch and its anonymous option. */
export function PrayerRequestAnswerTestimonyFields({
  control,
}: {
  control: Control<AnswerPrayerRequestFormValues>;
}) {
  const { t } = useTranslation();
  const share = useWatch({ control, name: "share_as_testimony" });

  return (
    <div className="space-y-3 rounded-lg border p-3">
      <Controller
        control={control}
        name="share_as_testimony"
        render={({ field }) => (
          <Field orientation="horizontal">
            <FieldContent>
              <FieldLabel htmlFor="share_as_testimony">{t("prayer_requests.answer_dialog.share_label")}</FieldLabel>
              <FieldDescription>{t("prayer_requests.answer_dialog.share_help")}</FieldDescription>
            </FieldContent>
            <Switch id="share_as_testimony" checked={field.value} onCheckedChange={field.onChange} />
          </Field>
        )}
      />
      {share && (
        <Controller
          control={control}
          name="testimony_anonymous"
          render={({ field }) => (
            <Field orientation="horizontal">
              <Checkbox
                id="testimony_anonymous"
                checked={field.value}
                onCheckedChange={(v) => field.onChange(v === true)}
              />
              <FieldLabel htmlFor="testimony_anonymous" className="font-normal">
                {t("prayer_requests.answer_dialog.anonymous_label")}
              </FieldLabel>
            </Field>
          )}
        />
      )}
    </div>
  );
}
