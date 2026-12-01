"use client";

import type { UseFormReturn } from "react-hook-form";
import { Church } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FieldGroup } from "@/components/ui/field";
import { useTranslation } from "@/context/i18n-context";
import type { ChurchSettingsFormData } from "../validations";
import { ChurchSettingsIdentitySection } from "./church/ChurchSettingsIdentitySection";
import { ChurchSettingsSocialFields } from "./church/ChurchSettingsSocialFields";
import { ChurchSettingsLocaleFields } from "./church/ChurchSettingsLocaleFields";
import { ChurchSettingsBrandingSection } from "./church/ChurchSettingsBrandingSection";
import { ChurchSettingsMediaConfigSection } from "./church/ChurchSettingsMediaConfigSection";

interface ChurchSettingsTabProps {
  form: UseFormReturn<ChurchSettingsFormData>;
  onSubmit: (data: ChurchSettingsFormData) => Promise<void>;
}

export function ChurchSettingsTab({ form, onSubmit }: ChurchSettingsTabProps) {
  const { t } = useTranslation();

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <Church className="h-5 w-5" />
          <span>{t("settings.church.title")}</span>
        </CardTitle>
        <CardDescription>{t("settings.church.description")}</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <FieldGroup className="space-y-4">
            <ChurchSettingsIdentitySection control={form.control} />
            <ChurchSettingsSocialFields control={form.control} />
            <ChurchSettingsLocaleFields form={form} />
            <ChurchSettingsBrandingSection form={form} />
            <ChurchSettingsMediaConfigSection control={form.control} />
          </FieldGroup>

          <Button type="submit" disabled={form.formState.isSubmitting}>
            {form.formState.isSubmitting ? t("common.save") + "..." : t("common.save")}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
