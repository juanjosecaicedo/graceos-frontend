"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import { useForm, Controller, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field, FieldLabel, FieldError } from "@/components/ui/field";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import ChruchComboboxField from "@/components/church-field";
import { useMembersMutations } from "@/modules/members/hooks/useMembersMutations";
import { useTranslation } from "@/context/i18n-context";
import { VisitorCreateData } from "@/modules/members/types/members";
import { getVisitorCreateSchema, type VisitorFormValues } from "../validations/visitorValidation";
import { VisitorCreateContactFields } from "./visitor-create-contact-fields";

export function VisitorCreateForm() {
  const router = useRouter();
  const { t } = useTranslation();
  const { createVisitor } = useMembersMutations();
  const schema = useMemo(() => getVisitorCreateSchema(t), [t]);

  const form = useForm<VisitorFormValues>({
    resolver: zodResolver(schema) as Resolver<VisitorFormValues>,
    defaultValues: {
      first_name: "",
      last_name: "",
      membership_date: new Date().toISOString().split("T")[0],
      document_type: "",
      document_number: "",
      email: "",
      phone: "",
      address: "",
      birth_date: "",
      gender: "",
      marital_status: undefined,
    },
  });

  const errors = form.formState.errors;

  const onSubmit = async (values: VisitorFormValues) => {
    const payload: VisitorCreateData = {
      first_name: values.first_name,
      last_name: values.last_name,
      membership_date: values.membership_date,
      church_id: values.church_id,
      document_type: values.document_type || null,
      document_number: values.document_number || null,
      email: values.email || null,
      phone: values.phone || null,
      address: values.address || null,
      birth_date: values.birth_date || null,
      gender: values.gender || null,
      marital_status: values.marital_status || null,
    };
    await createVisitor.mutateAsync(payload);
    router.push("/members/visitors");
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("members.visitors.form.title")}</CardTitle>
        <CardDescription>{t("members.visitors.form.description")}</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field data-invalid={!!errors.first_name}><FieldLabel htmlFor="first_name">{t("members.form_fields.personal.first_name")}</FieldLabel><Input id="first_name" {...form.register("first_name")} aria-invalid={!!errors.first_name} />{errors.first_name && <FieldError errors={[errors.first_name]} />}</Field>
            <Field data-invalid={!!errors.last_name}><FieldLabel htmlFor="last_name">{t("members.form_fields.personal.last_name")}</FieldLabel><Input id="last_name" {...form.register("last_name")} aria-invalid={!!errors.last_name} />{errors.last_name && <FieldError errors={[errors.last_name]} />}</Field>
            <Field data-invalid={!!errors.membership_date}><FieldLabel htmlFor="membership_date">{t("members.visitors.form.membership_date")}</FieldLabel><Input id="membership_date" type="date" {...form.register("membership_date")} aria-invalid={!!errors.membership_date} />{errors.membership_date && <FieldError errors={[errors.membership_date]} />}</Field>
            <Controller control={form.control} name="church_id" render={({ field, fieldState }) => (<Field data-invalid={fieldState.invalid}><FieldLabel htmlFor={field.name}>{t("members.form_fields.personal.church")}</FieldLabel><ChruchComboboxField type="openField" id={field.name} aria-invalid={fieldState.invalid} value={field.value ? Number(field.value) : undefined} onChange={(val) => field.onChange(val ? Number(val) : undefined)} placeholder={t("members.form_fields.personal.church")} />{fieldState.invalid && <FieldError errors={[fieldState.error]} />}</Field>)} />
            <Controller control={form.control} name="document_type" render={({ field, fieldState }) => (<Field data-invalid={fieldState.invalid}><FieldLabel htmlFor="document_type">{t("members.form_fields.personal.document_type")}</FieldLabel><Select value={field.value} onValueChange={field.onChange}><SelectTrigger id="document_type" aria-invalid={fieldState.invalid}><SelectValue placeholder={t("members.form_fields.personal.select_type")} /></SelectTrigger><SelectContent><SelectItem value="national_id">{t("members.document_type.cedula")}</SelectItem><SelectItem value="passport">{t("members.document_type.pasaporte")}</SelectItem><SelectItem value="foreign_id">{t("members.document_type.cedula_extranjeria")}</SelectItem><SelectItem value="identity_card">{t("members.document_type.tarjeta_identidad")}</SelectItem><SelectItem value="other">{t("members.document_type.otro")}</SelectItem></SelectContent></Select>{fieldState.invalid && <FieldError errors={[fieldState.error]} />}</Field>)} />
            <Field data-invalid={!!errors.document_number}><FieldLabel htmlFor="document_number">{t("members.form_fields.personal.document_number")}</FieldLabel><Input id="document_number" {...form.register("document_number")} placeholder={t("members.form_fields.personal.document_placeholder")} aria-invalid={!!errors.document_number} />{errors.document_number && <FieldError errors={[errors.document_number]} />}</Field>
          </div>
          <VisitorCreateContactFields form={form} />
          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="outline" onClick={() => router.push("/members/visitors")}>{t("members.visitors.form.cancel")}</Button>
            <Button type="submit" disabled={createVisitor.isPending}>{createVisitor.isPending ? t("members.visitors.form.saving") : t("members.visitors.form.save")}</Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
