"use client"

import { useFinanceSettings } from "../../hooks/useFinanceSettings"
import { FinanceSettingsTab } from "../finance-settings-tab"
import { SettingsPanelLoading } from "../settings-panel-loading"

export function BillingSection() {
  const { form, isLoading, onSubmit, siigoMetadata } = useFinanceSettings()
  if (isLoading) return <SettingsPanelLoading />

  return (
    <FinanceSettingsTab
      form={form}
      onSubmit={onSubmit}
      siigoMetadata={siigoMetadata.metadata}
      loadingSiigoMetadata={siigoMetadata.loading}
      onLoadSiigoMetadata={() => siigoMetadata.loadMetadata("FC")}
      onLoadSiigoPaymentTypes={siigoMetadata.loadPaymentTypes}
    />
  )
}
