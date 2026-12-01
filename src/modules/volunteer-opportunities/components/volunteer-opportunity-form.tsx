"use client";

import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  getVolunteerOpportunitySchema,
  type VolunteerOpportunityFormData,
} from "@/modules/volunteer-opportunities/validations";
import { VolunteerOpportunityAttributes } from "@/modules/volunteer-opportunities/types";
import { useVolunteerOpportunitiesMutations } from "@/modules/volunteer-opportunities/hooks/useVolunteerOpportunitiesMutations";
import { useTranslation } from "@/context/i18n-context";
import { FieldGroup } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import { VolunteerOpportunityBasicFields } from "./volunteer-opportunity-basic-fields";
import { VolunteerOpportunityScheduleFields } from "./volunteer-opportunity-schedule-fields";

interface VolunteerOpportunityFormProps {
  mode: "create" | "edit";
  initial_data?: VolunteerOpportunityAttributes;
  id?: string;
}

export function VolunteerOpportunityForm({ mode, initial_data, id }: VolunteerOpportunityFormProps) {
  const router = useRouter();
  const { t, locale } = useTranslation();
  const { createOpportunity, updateOpportunity } = useVolunteerOpportunitiesMutations();

  const form = useForm<VolunteerOpportunityFormData>({
    resolver: zodResolver(getVolunteerOpportunitySchema(t)),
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

  const isSubmitting = form.formState.isSubmitting || createOpportunity.isPending || updateOpportunity.isPending;

  const onSubmit = async (data: VolunteerOpportunityFormData) => {
    if (mode === "create") {
      await createOpportunity.mutateAsync(data);
    } else {
      await updateOpportunity.mutateAsync({ id: id!, data: { ...data, id: id! } });
    }
    router.push(`/${locale}/volunteering`);
    router.refresh();
  };

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
      <FieldGroup className="space-y-6">
        <VolunteerOpportunityBasicFields form={form} />
        <VolunteerOpportunityScheduleFields form={form} mode={mode} />
      </FieldGroup>
      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="outline" onClick={() => router.push(`/${locale}/volunteering`)}>
          {t("common.cancel")}
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {mode === "create" ? t("volunteering.opportunities.form.btn_create") : t("volunteering.opportunities.form.btn_update")}
        </Button>
      </div>
    </form>
  );
}
