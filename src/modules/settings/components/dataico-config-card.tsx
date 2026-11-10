"use client";

import { UseFormReturn } from "react-hook-form";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { FieldGroup } from "@/components/ui/field";
import { FinanceFormData } from "../validations";
import { useTranslation } from "@/context/i18n-context";
import { DataicoInputField } from "./dataico/DataicoInputField";

interface DataicoConfigCardProps {
  form: UseFormReturn<FinanceFormData>;
}

export function DataicoConfigCard({ form }: DataicoConfigCardProps) {
  const { t } = useTranslation();

  return (
    <Card className="border-green-200 bg-green-50/50">
      <CardHeader>
        <CardTitle className="text-base">
          {t("settings.finance.dataico_title")}
        </CardTitle>
        <CardDescription>
          {t("settings.finance.dataico_description")}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <FieldGroup className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <DataicoInputField
              control={form.control}
              name="finance_dataico_config.account_id"
              label={t("settings.finance.dataico_account_id_label")}
              placeholder={t("settings.finance.dataico_account_id_placeholder")}
            />
            <DataicoInputField
              control={form.control}
              name="finance_dataico_config.auth_token"
              label={t("settings.finance.dataico_auth_token_label")}
              placeholder={t("settings.finance.dataico_auth_token_placeholder")}
              type="password"
            />
          </div>
          <DataicoInputField
            control={form.control}
            name="finance_dataico_config.user_email"
            label={t("settings.finance.dataico_user_email_label")}
            placeholder={t("settings.finance.dataico_user_email_placeholder")}
          />
        </FieldGroup>
      </CardContent>
    </Card>
  );
}
