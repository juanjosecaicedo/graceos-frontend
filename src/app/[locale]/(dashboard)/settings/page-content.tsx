"use client"

import { useState } from "react"
import { Tabs, TabsContent } from "@/components/ui/tabs"
import { useWatch } from "react-hook-form"
import { useTranslation } from "@/context/i18n-context"
import { AppointmentsSettingsTab } from "@/modules/appointments/components/appointments-settings-tab"
import { VolunteerOpportunitiesSettingsTab } from "@/modules/volunteer-opportunities/components/volunteer-opportunities-settings-tab"
import { EventsSettingsTab } from "@/modules/events/components/events-settings-tab"
import DashboardSettingsTab from "@/modules/dashboard/components/dashboard-settings-tab"
import { ChurchSettingsTab } from "@/modules/settings/components/church-settings-tab"
import { MembershipSettingsTab } from "@/modules/settings/components/membership-settings-tab"
import { FinanceSettingsTab } from "@/modules/settings/components/finance-settings-tab"
import { NotificationsSettingsTab } from "@/modules/settings/components/notifications-settings-tab"
import { SecuritySettingsTab } from "@/modules/settings/components/security-settings-tab"
import { SmtpSettingsTab } from "@/modules/settings/components/smtp/smtp-settings-tab"
import { AbsencesSettingsTab } from "@/modules/settings/components/absences-settings-tab"
import { AiSettingsTab } from "@/modules/ai/components/settings/ai-settings-tab"
import { DailyChallengeSettingsTab } from "@/modules/daily-challenges/components/settings/daily-challenge-settings-tab"
import { SettingsSidebarNav } from "@/modules/settings/components/settings-sidebar-nav"
import { SettingsSummaryCards } from "@/modules/settings/components/settings-summary-cards"
import { SettingsPanelLoading } from "@/modules/settings/components/settings-panel-loading"
import { SettingsTabValue } from "@/modules/settings/config/settings-nav"
import { useChurchSettings } from "@/modules/settings/hooks/useChurchSettings"
import { useMembershipSettings } from "@/modules/settings/hooks/useMembershipSettings"
import { useDashboardSettingsForm } from "@/modules/settings/hooks/useDashboardSettingsForm"
import { useFinanceSettings } from "@/modules/settings/hooks/useFinanceSettings"
import { useNotificationSettings } from "@/modules/settings/hooks/useNotificationSettings"
import { useSecuritySettings } from "@/modules/settings/hooks/useSecuritySettings"

export default function SettingsPage() {
  const { t, locale } = useTranslation()
  const [activeTab, setActiveTab] = useState<SettingsTabValue>("church")

  const church = useChurchSettings(locale)
  const membership = useMembershipSettings()
  const dashboard = useDashboardSettingsForm()
  const finance = useFinanceSettings()
  const notifications = useNotificationSettings()
  const security = useSecuritySettings()

  const churchAppName = useWatch({ control: church.form.control, name: 'app_name' })
  const churchSystemLanguage = useWatch({ control: church.form.control, name: 'system_language' })
  const churchSystemTimezone = useWatch({ control: church.form.control, name: 'system_timezone' })

  return (
    <div className="flex flex-col space-y-8 pb-10">
      <div className="flex flex-col gap-1">
        <h1 className="text-3xl font-bold tracking-tight">{t("settings.page_title")}</h1>
        <p className="text-muted-foreground">
          {t("settings.page_description")}
        </p>
      </div>

      <div className="flex flex-col space-y-8 lg:flex-row lg:space-x-12 lg:space-y-0">
        <SettingsSidebarNav activeTab={activeTab} onTabChange={setActiveTab} />

        <main className="flex-1 space-y-8">
          <SettingsSummaryCards
            churchName={churchAppName}
            language={churchSystemLanguage}
            timezone={churchSystemTimezone}
          />

          <Tabs value={activeTab} className="w-full border-none p-0 shadow-none">
            <TabsContent value="church" className="mt-0 outline-hidden">
              {church.isLoading
                ? <SettingsPanelLoading />
                : <ChurchSettingsTab form={church.form} onSubmit={church.onSubmit} />}
            </TabsContent>

            <TabsContent value="membership" className="mt-0 outline-hidden">
              {membership.isLoading
                ? <SettingsPanelLoading />
                : <MembershipSettingsTab form={membership.form} onSubmit={membership.onSubmit} />}
            </TabsContent>

            <TabsContent value="dashboard" className="mt-0 outline-hidden">
              {dashboard.isLoading
                ? <SettingsPanelLoading />
                : <DashboardSettingsTab form={dashboard.form} onSubmit={dashboard.onSubmit} />}
            </TabsContent>

            <TabsContent value="finance" className="mt-0 outline-hidden">
              {finance.isLoading
                ? <SettingsPanelLoading />
                : (
                  <FinanceSettingsTab
                    form={finance.form}
                    onSubmit={finance.onSubmit}
                    siigoMetadata={finance.siigoMetadata.metadata}
                    loadingSiigoMetadata={finance.siigoMetadata.loading}
                    onLoadSiigoMetadata={() => finance.siigoMetadata.loadMetadata("FC")}
                    onLoadSiigoPaymentTypes={finance.siigoMetadata.loadPaymentTypes}
                  />
                )}
            </TabsContent>

            <TabsContent value="notifications" className="mt-0 outline-hidden">
              {notifications.isLoading
                ? <SettingsPanelLoading />
                : (
                  <NotificationsSettingsTab
                    settings={notifications.settings}
                    onChange={notifications.onChange}
                    onSave={notifications.onSave}
                  />
                )}
            </TabsContent>

            <TabsContent value="smtp" className="mt-0 outline-hidden">
              <SmtpSettingsTab />
            </TabsContent>

            <TabsContent value="appointments" className="mt-0 outline-hidden">
              <AppointmentsSettingsTab />
            </TabsContent>

            <TabsContent value="events" className="mt-0 outline-hidden">
              <EventsSettingsTab />
            </TabsContent>

            <TabsContent value="volunteering" className="mt-0 outline-hidden">
              <VolunteerOpportunitiesSettingsTab />
            </TabsContent>

            <TabsContent value="absences" className="mt-0 outline-hidden">
              <AbsencesSettingsTab />
            </TabsContent>

            <TabsContent value="ai" className="mt-0 outline-hidden">
              <AiSettingsTab />
            </TabsContent>

            <TabsContent value="daily_challenge" className="mt-0 outline-hidden">
              <DailyChallengeSettingsTab />
            </TabsContent>

            <TabsContent value="security" className="mt-0 outline-hidden">
              {security.isLoading
                ? <SettingsPanelLoading />
                : (
                  <SecuritySettingsTab
                    settings={security.settings}
                    onChange={security.onChange}
                    onSave={security.onSave}
                  />
                )}
            </TabsContent>
          </Tabs>
        </main>
      </div>
    </div>
  )
}
