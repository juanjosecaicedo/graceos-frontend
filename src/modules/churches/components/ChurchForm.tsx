"use client";

import type { ChurchAttributes } from "@/modules/churches/types";
import { FieldGroup } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { ChurchBasicFields } from "./church-form/ChurchBasicFields";
import { ChurchLocationFields } from "./church-form/ChurchLocationFields";
import { ChurchBrandingFields } from "./church-form/ChurchBrandingFields";
import { ChurchHierarchyFields } from "./church-form/ChurchHierarchyFields";
import { useChurchFormState } from "./church-form/useChurchFormState";

interface ChurchFormProps {
  mode: "create" | "edit";
  initial_data?: ChurchAttributes;
  id?: string | number;
}

export function ChurchForm({ mode, initial_data, id }: ChurchFormProps) {
  const { form, onSubmit, isSubmitting, districtsData, t } = useChurchFormState({ mode, initial_data, id });

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <FieldGroup>
        <ChurchBasicFields control={form.control} />
        <ChurchLocationFields control={form.control} setValue={form.setValue} />
        <ChurchBrandingFields control={form.control} />
        <ChurchHierarchyFields control={form.control} districts={districtsData?.data} />
      </FieldGroup>

      <div className="flex justify-end pt-2">
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting
            ? t("churches.form.btn_saving")
            : mode === "create"
              ? t("churches.form.btn_create")
              : t("churches.form.btn_update")}
        </Button>
      </div>
    </form>
  );
}
