"use client";

import { useMemo } from "react";
import { useForm, Controller, Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { getNewBelieverSchema, NewBelieverFormData } from "@/modules/members/validations/newBelieverValidation";
import { useCreateNewBeliever } from "@/modules/members/hooks/useCreateNewBeliever";
import { NewBelieverContactFields } from "@/modules/members/components/new-believer-contact-fields";
import ChruchComboboxField from "@/components/church-field";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/context/i18n-context";

export function NewBelieverForm({
  defaultChurchId,
  onSuccess,
}: {
  defaultChurchId?: number;
  onSuccess: () => void;
}) {
  const { t } = useTranslation();
  const createMutation = useCreateNewBeliever();
  const schema = useMemo(() => getNewBelieverSchema(t), [t]);

  const form = useForm<NewBelieverFormData>({
    resolver: zodResolver(schema) as Resolver<NewBelieverFormData>,
    defaultValues: {
      first_name: "",
      last_name: "",
      church_id: defaultChurchId,
      email: "",
      phone: "",
      address: "",
      membership_date: new Date().toISOString().split("T")[0],
      notes: "",
    },
  });

  const onSubmit = async (values: NewBelieverFormData) => {
    await createMutation.mutateAsync(values);
    onSuccess();
  };

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <Controller control={form.control} name="first_name" render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor="nb_first">{t("members.new_believer_dialog.first_name")}</FieldLabel>
            <Input id="nb_first" aria-invalid={fieldState.invalid} {...field} />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )} />
        <Controller control={form.control} name="last_name" render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor="nb_last">{t("members.new_believer_dialog.last_name")}</FieldLabel>
            <Input id="nb_last" aria-invalid={fieldState.invalid} {...field} />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )} />
        <Controller control={form.control} name="email" render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor="nb_email">{t("members.new_believer_dialog.email")}</FieldLabel>
            <Input id="nb_email" type="email" aria-invalid={fieldState.invalid} {...field} value={field.value ?? ""} />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )} />
        <Controller control={form.control} name="phone" render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor="nb_phone">{t("members.new_believer_dialog.phone")}</FieldLabel>
            <Input id="nb_phone" aria-invalid={fieldState.invalid} {...field} value={field.value ?? ""} />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )} />
      </div>
      <Controller control={form.control} name="church_id" render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid}>
          <FieldLabel htmlFor="nb_church">{t("members.new_believer_dialog.church")}</FieldLabel>
          <ChruchComboboxField type="openField" id="nb_church" aria-invalid={fieldState.invalid} value={field.value ? Number(field.value) : undefined} onChange={(val) => field.onChange(val ? Number(val) : undefined)} placeholder={t("members.new_believer_dialog.church_placeholder")} />
          {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
        </Field>
      )} />
      <NewBelieverContactFields control={form.control} />
      <Button type="submit" disabled={createMutation.isPending} className="w-full">
        {createMutation.isPending ? t("common.saving") : t("members.new_believer_dialog.submit")}
      </Button>
    </form>
  );
}

