"use client";

import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useTranslation } from "@/context/i18n-context";
import { KidCheckoutData, KidPickupPersonResource } from "../../types";
import { KidCheckoutFormValues, createKidCheckoutSchema } from "../../validations/checkout";
import { CheckoutCodeField } from "./checkout-code-field";
import { PickupPeoplePicker } from "./pickup-people-picker";

interface Props {
  checkinId: string;
  requireCode: boolean;
  people: KidPickupPersonResource[];
  isPending: boolean;
  onSubmit: (values: KidCheckoutData) => Promise<void>;
}

export function KidCheckoutForm({ checkinId, requireCode, people, isPending, onSubmit }: Props) {
  const { t } = useTranslation();
  const form = useForm<KidCheckoutFormValues>({
    resolver: zodResolver(createKidCheckoutSchema(t, requireCode)),
    defaultValues: { code: "", person_id: null, unlisted_name: "" },
  });

  const submit = form.handleSubmit(({ code, person_id, unlisted_name }) =>
    onSubmit({
      code: code || undefined,
      ...(person_id !== null ? { person_id } : { unlisted_name }),
    })
  );

  return (
    <form onSubmit={submit} className="space-y-6">
      {requireCode && <CheckoutCodeField control={form.control} checkinId={checkinId} />}
      <PickupPeoplePicker control={form.control} people={people} />
      <Controller
        control={form.control}
        name="unlisted_name"
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor="unlisted_name">{t("kids_checkin.checkout.unlisted")}</FieldLabel>
            <Input
              {...field}
              id="unlisted_name"
              onChange={(e) => { field.onChange(e.target.value); if (e.target.value) form.setValue("person_id", null); }}
            />
            <FieldDescription>{t("kids_checkin.checkout.unlisted_hint")}</FieldDescription>
            {fieldState.error && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />
      <Button type="submit" size="lg" className="w-full" disabled={isPending}>{t("kids_checkin.checkout.submit")}</Button>
    </form>
  );
}
