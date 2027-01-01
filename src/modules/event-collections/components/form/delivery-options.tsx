"use client";

import { Controller, type Control } from "react-hook-form";
import { Checkbox } from "@/components/ui/checkbox";
import { FieldDescription, FieldError, FieldLegend, FieldSet } from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import { useTranslation } from "@/context/i18n-context";
import { useChurchDeliveryMethods } from "../../hooks/useDeliveryMethods";
import { useSelectedEvent } from "../../hooks/useEventOptions";
import type { CollectionFormInput, CollectionFormValues } from "../../validations";
import { formatMoney } from "../../utils/format";

/** Las formas de entrega de la iglesia que organiza el evento. */
export function DeliveryOptions({ control, eventId }: { control: Control<CollectionFormInput, unknown, CollectionFormValues>; eventId: number | null }) {
  const { t, locale } = useTranslation();
  const { data: event } = useSelectedEvent(eventId);
  const { data: methods } = useChurchDeliveryMethods(event?.attributes.church_id ?? undefined);

  return (
    <Controller control={control} name="delivery_method_ids" render={({ field, fieldState: { invalid, error } }) => {
      const toggle = (id: number, isOn: boolean) => field.onChange(isOn ? [...field.value, id] : field.value.filter((other) => other !== id));
      const options = methods?.filter(({ id, attributes }) => attributes.is_active || field.value.includes(Number(id)));
      return (
        <FieldSet data-invalid={invalid} className="gap-2">
          <FieldLegend variant="label" className="font-semibold">{t("eventCollections.delivery.title")}</FieldLegend>
          {eventId === null && <FieldDescription>{t("eventCollections.form.delivery_event_first")}</FieldDescription>}
          {eventId !== null && !options && <Spinner />}
          {options?.length === 0 && <FieldDescription>{t("eventCollections.form.delivery_none")}</FieldDescription>}
          {options?.map(({ id, attributes: { type, name, address, cost, is_active } }) => (
            <label key={id} className="flex min-h-11 cursor-pointer items-start gap-2.5 py-1.5">
              <Checkbox checked={field.value.includes(Number(id))} onCheckedChange={(checked) => toggle(Number(id), checked === true)} className="mt-0.5 size-5" />
              <span className="min-w-0">
                <span className="font-medium">{name}</span>
                {!is_active && <span className="text-muted-foreground"> ({t("eventCollections.delivery.inactive").toLowerCase()})</span>}
                <span className="block text-muted-foreground">
                  {type === "pickup" ? address : t("eventCollections.delivery.shipping_price", { price: cost > 0 ? formatMoney(cost, locale) : t("eventCollections.delivery.free") })}
                </span>
              </span>
            </label>
          ))}
          {eventId !== null && (
            // En otra pestaña, para no perder lo escrito aquí.
            <a href={`/${locale}/event-collections/delivery/create`} target="_blank" className="inline-flex min-h-11 items-center self-start font-medium underline underline-offset-3 sm:min-h-8">{t("eventCollections.form.delivery_new")}</a>
          )}
          {invalid && <FieldError errors={[error]} />}
        </FieldSet>
      );
    }} />
  );
}
