"use client";

import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  volunteerOpportunitySchema,
  type VolunteerOpportunityFormData,
} from "@/modules/volunteer-opportunities/validations";
import { VolunteerOpportunityAttributes } from "@/modules/volunteer-opportunities/types";
import { useVolunteerOpportunitiesMutations } from "@/modules/volunteer-opportunities/hooks/useVolunteerOpportunitiesMutations";
import { useTranslation } from "@/context/i18n-context";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import ChurchField from "@/components/forms/ChurchField";
import TagsInputField from "@/components/forms/TagsInputField";

interface VolunteerOpportunityFormProps {
  mode: "create" | "edit";
  initial_data?: VolunteerOpportunityAttributes;
  id?: string;
}

export function VolunteerOpportunityForm({
  mode,
  initial_data,
  id,
}: VolunteerOpportunityFormProps) {
  const router = useRouter();
  const { t } = useTranslation();
  const { createOpportunity, updateOpportunity } =
    useVolunteerOpportunitiesMutations();

  const form = useForm<VolunteerOpportunityFormData>({
    resolver: zodResolver(volunteerOpportunitySchema),
    defaultValues: {
      title: initial_data?.title ?? "",
      description: initial_data?.description ?? "",
      required_skills: initial_data?.required_skills ?? [],
      time_commitment: initial_data?.time_commitment ?? "",
      start_date: initial_data?.start_date ?? "",
      end_date: initial_data?.end_date ?? "",
      volunteers_needed: initial_data?.volunteers_needed ?? 1,
      status: initial_data?.status,
      church_id: initial_data?.church_id ?? undefined,
    },
  });

  const isSubmitting =
    form.formState.isSubmitting ||
    createOpportunity.isPending ||
    updateOpportunity.isPending;

  const onSubmit = async (data: VolunteerOpportunityFormData) => {
    if (mode === "create") {
      await createOpportunity.mutateAsync(data);
    } else {
      await updateOpportunity.mutateAsync({ id: id!, ...data });
    }
    router.push("/volunteering");
    router.refresh();
  };

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
      <FieldGroup className="space-y-6">
        <Controller
          control={form.control}
          name="title"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>
                {t("volunteering.opportunities.form.title_label")}
              </FieldLabel>
              <Input
                id={field.name}
                aria-invalid={fieldState.invalid}
                placeholder={t(
                  "volunteering.opportunities.form.title_placeholder",
                )}
                {...field}
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <Controller
          control={form.control}
          name="description"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>
                {t("volunteering.opportunities.form.description_label")}
              </FieldLabel>
              <Textarea
                id={field.name}
                aria-invalid={fieldState.invalid}
                rows={4}
                placeholder={t(
                  "volunteering.opportunities.form.description_placeholder",
                )}
                {...field}
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <TagsInputField
          form={form}
          name="required_skills"
          label={t("volunteering.opportunities.form.required_skills_label")}
          placeholder={t(
            "volunteering.opportunities.form.required_skills_placeholder",
          )}
        />

        <Controller
          control={form.control}
          name="time_commitment"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>
                {t("volunteering.opportunities.form.time_commitment_label")}
              </FieldLabel>
              <Input
                id={field.name}
                aria-invalid={fieldState.invalid}
                placeholder={t(
                  "volunteering.opportunities.form.time_commitment_placeholder",
                )}
                {...field}
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Controller
            control={form.control}
            name="start_date"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={field.name}>
                  {t("volunteering.opportunities.form.start_date_label")}
                </FieldLabel>
                <Input
                  id={field.name}
                  aria-invalid={fieldState.invalid}
                  type="date"
                  {...field}
                />
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />
          <Controller
            control={form.control}
            name="end_date"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={field.name}>
                  {t("volunteering.opportunities.form.end_date_label")}
                </FieldLabel>
                <Input
                  id={field.name}
                  aria-invalid={fieldState.invalid}
                  type="date"
                  {...field}
                />
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Controller
            control={form.control}
            name="volunteers_needed"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={field.name}>
                  {t("volunteering.opportunities.form.volunteers_needed_label")}
                </FieldLabel>
                <Input
                  id={field.name}
                  aria-invalid={fieldState.invalid}
                  type="number"
                  min={1}
                  value={field.value}
                  onChange={(e) =>
                    field.onChange(
                      e.target.value === ""
                        ? undefined
                        : Number(e.target.value),
                    )
                  }
                />
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />

          {mode === "edit" && (
            <Controller
              control={form.control}
              name="status"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name}>
                    {t("volunteering.opportunities.form.status_label")}
                  </FieldLabel>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger id={field.name} aria-invalid={fieldState.invalid} className="w-full">
                      <SelectValue
                        placeholder={t(
                          "volunteering.opportunities.form.status_placeholder",
                        )}
                      />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="open">
                        {t("volunteering.opportunities.status.open")}
                      </SelectItem>
                      <SelectItem value="closed">
                        {t("volunteering.opportunities.status.closed")}
                      </SelectItem>
                      <SelectItem value="completed">
                        {t("volunteering.opportunities.status.completed")}
                      </SelectItem>
                      <SelectItem value="cancelled">
                        {t("volunteering.opportunities.status.cancelled")}
                      </SelectItem>
                    </SelectContent>
                  </Select>
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
          )}
        </div>

        <ChurchField
          form={form}
          name="church_id"
          label={t("volunteering.opportunities.form.church_label")}
          placeholder={t("volunteering.opportunities.form.church_placeholder")}
        />
      </FieldGroup>

      <div className="flex justify-end gap-2 pt-2">
        <Button
          type="button"
          variant="outline"
          onClick={() => router.push("/volunteering")}
        >
          {t("common.cancel")}
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {mode === "create"
            ? t("volunteering.opportunities.form.btn_create")
            : t("volunteering.opportunities.form.btn_update")}
        </Button>
      </div>
    </form>
  );
}
