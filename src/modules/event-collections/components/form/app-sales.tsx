"use client";

import { useWatch, type Control } from "react-hook-form";
import { useTranslation } from "@/context/i18n-context";
import { TextField } from "@/modules/sermons/components/form/text-field";
import type { CollectionFormInput, CollectionFormValues } from "../../validations";
import { DeliveryOptions } from "./delivery-options";
import { SwitchField } from "./switch-field";

/** Lo que se pide para que los miembros aparten productos desde la app. */
export function AppSales({ control }: { control: Control<CollectionFormInput, unknown, CollectionFormValues> }) {
  const { t } = useTranslation();
  const [isSelling, eventId] = useWatch({ control, name: ["sells_in_app", "event_id"] });

  return (
    <section className="flex flex-col gap-5 border-t pt-6">
      <SwitchField control={control} name="sells_in_app" label={t("eventCollections.form.sells_in_app")} help={t("eventCollections.form.sells_in_app_help")} />
      {isSelling && (
        <>
          <div className="flex flex-col gap-2 sm:max-w-72">
            <TextField control={control} name="order_deadline" type="date" label={t("eventCollections.form.deadline")} />
            <p className="text-pretty text-muted-foreground">{t("eventCollections.form.deadline_help")}</p>
          </div>
          <DeliveryOptions control={control} eventId={eventId} />
        </>
      )}
    </section>
  );
}
