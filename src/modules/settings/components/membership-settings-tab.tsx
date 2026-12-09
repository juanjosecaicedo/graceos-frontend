"use client";

import type { UseFormReturn } from "react-hook-form";
import { useTranslation } from "@/context/i18n-context";
import type { MembershipFormData } from "../validations";
import { SettingsCard } from "./layout/settings-card";
import { SettingsFormSection } from "./layout/settings-form-section";
import { MembershipSettingsFields } from "./membership/MembershipSettingsFields";

interface MembershipSettingsTabProps {
  form: UseFormReturn<MembershipFormData>;
  onSubmit: (data: MembershipFormData) => Promise<void>;
}

const LABELS = {
  membership_auto_approve: "settings.membership.auto_approve_label",
  membership_require_baptism: "settings.membership.require_baptism_label",
  membership_min_age: "settings.membership.min_age_label",
};

export function MembershipSettingsTab({ form, onSubmit }: MembershipSettingsTabProps) {
  const { t } = useTranslation();

  return (
    <SettingsFormSection form={form} labels={LABELS} onSubmit={onSubmit}>
      <SettingsCard title={t("settings.membership.title")} description={t("settings.membership.description")}>
        <MembershipSettingsFields control={form.control} />
      </SettingsCard>
    </SettingsFormSection>
  );
}
