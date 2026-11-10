"use client";

import { UseFormReturn } from "react-hook-form";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Users } from "lucide-react";
import { MembershipFormData } from "../validations";
import { useTranslation } from "@/context/i18n-context";
import { MembershipSettingsFields } from "./membership/MembershipSettingsFields";

interface MembershipSettingsTabProps {
  form: UseFormReturn<MembershipFormData>;
  onSubmit: (data: MembershipFormData) => Promise<void>;
}

export function MembershipSettingsTab({
  form,
  onSubmit,
}: MembershipSettingsTabProps) {
  const { t } = useTranslation();

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <Users className="h-5 w-5" />
          <span>{t("settings.membership.title")}</span>
        </CardTitle>
        <CardDescription>
          {t("settings.membership.description")}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <MembershipSettingsFields control={form.control} />

          <Button type="submit" disabled={form.formState.isSubmitting}>
            {form.formState.isSubmitting
              ? t("common.save") + "..."
              : t("common.save")}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
