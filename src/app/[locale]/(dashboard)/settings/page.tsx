"use client"

import { useState, useEffect } from "react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useToast } from "@/hooks/use-toast"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm, useWatch } from "react-hook-form"
import {
  getChurchSettingsSchema,
  membershipSchema,
  getFinanceSchema,
  type ChurchSettingsFormData,
  type MembershipFormData,
  type FinanceFormData,
  type SiigoMetadata,
  type NotificationSettings,
  type SecuritySettings,
} from "./schemas"
import { applyPrimaryColor, DEFAULT_PRIMARY_COLOR, LOCAL_STORAGE_COLOR_KEY } from "@/lib/color-utils"
import { Church, Users, CreditCard, Bell, Mail, Shield, CalendarCog, LayoutDashboard } from "lucide-react"
import { ChurchSettingsTab } from "./components/church-settings-tab"
import { MembershipSettingsTab } from "./components/membership-settings-tab"
import { FinanceSettingsTab } from "./components/finance-settings-tab"
import { NotificationsSettingsTab } from "./components/notifications-settings-tab"
import { SmtpSettingsTab } from "./components/smtp-settings-tab"
import { SecuritySettingsTab } from "./components/security-settings-tab"
import { AppointmentsSettingsTab } from "@/modules/appointments/components/appointments-settings-tab"
import { useTranslation } from "@/context/i18n-context"
import { useSettings } from "@/context/settings-context"
import DashboardSettingsTab from "@/modules/dashboard/components/dashboard-settings-tab"
import { dashboardSettingsSchema } from "@/modules/dashboard/validations"
import type { DashboardSettingsFormData } from "@/modules/dashboard/types"

async function getSettings(keys: string[]): Promise<Record<string, unknown>> {
  const res = await fetch(`/api/settings?keys=${encodeURIComponent(keys.join(','))}`)
  if (!res.ok) throw new Error('Error al obtener configuración')
  const { data } = await res.json()
  return data ?? {}
}

function getChurchDefaultValues(locale: string): ChurchSettingsFormData {
  return {
    app_name: '',
    app_address: '',
    app_phone: '',
    app_email: '',
    website_url: '',
    facebook_url: '',
    instagram_url: '',
    tiktok_url: '',
    youtube_url: '',
    app_logo: '',
    app_banner: '',
    system_timezone: 'America/Bogota',
    system_language: locale,
    app_primary_color: DEFAULT_PRIMARY_COLOR,
    media_gallery_folder: null,
  }
}

async function saveSettings(data: Record<string, unknown>): Promise<void> {
  const res = await fetch('/api/settings', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'setMultiple', data }),
  })
  if (!res.ok) throw new Error('Error al guardar configuración')
  const json = await res.json()
  if (!json.success) throw new Error('Error al guardar configuración')
}

export default function SettingsPage() {
  const { t, locale } = useTranslation()
  const { toast } = useToast()
  const { refreshSettings } = useSettings()
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState("church")

  const churchForm = useForm<ChurchSettingsFormData>({
    resolver: zodResolver(getChurchSettingsSchema(t)),
    defaultValues: getChurchDefaultValues(locale),
  })

  const churchAppName = useWatch({ control: churchForm.control, name: 'app_name' })
  const churchSystemLanguage = useWatch({ control: churchForm.control, name: 'system_language' })
  const churchSystemTimezone = useWatch({ control: churchForm.control, name: 'system_timezone' })

  const membershipForm = useForm<MembershipFormData>({
    resolver: zodResolver(membershipSchema(t)),
    defaultValues: {
      membership_auto_approve: false,
      membership_require_baptism: true,
      membership_min_age: 12,
    },
  })

  const dashboardForm = useForm<DashboardSettingsFormData>({
    resolver: zodResolver(dashboardSettingsSchema(t)),
    defaultValues: {
      enable_income_widget: true,
      enable_expense_widget: true,
      enable_donation_widget: true,
    },
  })

  const financeForm = useForm<FinanceFormData>({
    resolver: zodResolver(getFinanceSchema(t)),
    defaultValues: {
      finance_currency: 'COP',
      finance_tithe_percentage: 10,
      finance_enable_online_donations: false,
      finance_billing_software: 'dataico',
      finance_dataico_config: { account_id: '', auth_token: '', user_email: '' },
      finance_siigo_config: {
        username: '',
        access_key: '',
        invoice_document_id: 24446,
        purchase_document_id: 24446,
        seller_id: 629,
        payment_id: 567,
        tax_id: 1234,
        product_code: 'SERV001',
        cost_center_id: undefined,
        purchase_payment_id: 567,
        purchase_seller_id: 629,
        purchase_tax_id: 1234,
        purchase_product_code: 'SERV001',
      },
    },
  })

  const [notificationSettings, setNotificationSettings] = useState<NotificationSettings>({
    notifications_email_enabled: true,
    notifications_sms_enabled: false,
    notifications_whatsapp_enabled: false,
  })

  const [securitySettings, setSecuritySettings] = useState<SecuritySettings>({
    twoFactorAuth: false,
    sessionTimeout: 30,
    passwordExpiry: 90,
    loginAttempts: 5,
    auditLog: true,
  })

  const [siigoMetadata, setSiigoMetadata] = useState<SiigoMetadata>({
    documentTypes: [],
    users: [],
    taxes: [],
    paymentTypes: [],
    items: [],
    costCenters: [],
  })

  const [loadingSiigoMetadata, setLoadingSiigoMetadata] = useState(false)

  const loadSiigoMetadata = async (docType: string) => {
    try {
      setLoadingSiigoMetadata(true)
      const metaRes = await fetch('/api/siigo/metadata?type=')
      const metadata = metaRes.ok ? await metaRes.json() : {}

      let payments = []
      if (docType) {
        try {
          const payRes = await fetch(`/api/siigo/metadata?type=payment-types&documentId=${docType}`)
          if (payRes.ok) payments = await payRes.json()
        } catch (e) {
          console.error('Error fetching initial payment types:', e)
        }
      }

      setSiigoMetadata({
        documentTypes: metadata.documentTypes ?? [],
        users: metadata.users ?? [],
        taxes: metadata.taxes ?? [],
        paymentTypes: payments ?? [],
        items: metadata.items ?? [],
        costCenters: metadata.costCenters ?? [],
      })
    } catch (error) {
      console.error('Error loading Siigo metadata:', error)
    } finally {
      setLoadingSiigoMetadata(false)
    }
  }

  const loadSiigoPaymentTypes = async (documentId: number) => {
    try {
      const res = await fetch(`/api/siigo/metadata?type=payment-types&documentId=${documentId}`)
      const payments = res.ok ? await res.json() : []
      setSiigoMetadata(prev => ({ ...prev, paymentTypes: payments }))
    } catch (error) {
      console.error('Error loading Siigo payment types:', error)
    }
  }

  const loadAllConfigurations = async () => {
    try {
      setLoading(true)

      const [churchConfig, membershipConfig, dashboardConfig, financeConfig, notifConfig, secConfig] = await Promise.all([
        getSettings([
          'app_name', 'app_address', 'app_phone', 'app_email',
          'app_logo', 'app_banner', 'website_url', 'facebook_url', 'instagram_url', 'tiktok_url', 'youtube_url', 'system_timezone', 'system_language',
          'media_gallery_folder', 'app_primary_color',
        ]),
        getSettings(['membership_auto_approve', 'membership_require_baptism', 'membership_min_age']),
        getSettings(['enable_income_widget', 'enable_expense_widget', 'enable_donation_widget']),
        getSettings([
          'finance_currency', 'finance_tithe_percentage', 'finance_enable_online_donations',
          'finance_billing_software', 'finance_dataico_config', 'finance_siigo_config',
        ]),
        getSettings([
          'notifications_email_enabled', 'notifications_sms_enabled', 'notifications_whatsapp_enabled',
        ]),
        getSettings([
          'security_two_factor_auth', 'security_session_timeout', 'security_password_expiry',
          'security_login_attempts', 'security_audit_log',
        ]),
      ])

      const church = churchConfig as Partial<ChurchSettingsFormData>
      const membership = membershipConfig as Partial<MembershipFormData>
      const dashboard = dashboardConfig as Partial<DashboardSettingsFormData>
      const finance = financeConfig as Partial<FinanceFormData>
      const sec = secConfig as Partial<{
        security_two_factor_auth: boolean
        security_session_timeout: number
        security_password_expiry: number
        security_login_attempts: number
        security_audit_log: boolean
      }>

      const savedColor = church.app_primary_color ?? DEFAULT_PRIMARY_COLOR
      applyPrimaryColor(savedColor)
      localStorage.setItem(LOCAL_STORAGE_COLOR_KEY, savedColor)
      const mediaGalleryFolder = church.media_gallery_folder != null && `${church.media_gallery_folder}` !== ''
        ? Number(church.media_gallery_folder)
        : null
      churchForm.reset({
        ...getChurchDefaultValues(locale),
        ...church,
        app_primary_color: savedColor,
        media_gallery_folder: mediaGalleryFolder,
      })
      membershipForm.reset(membership)
      dashboardForm.reset({
        enable_income_widget: dashboard.enable_income_widget ?? true,
        enable_expense_widget: dashboard.enable_expense_widget ?? true,
        enable_donation_widget: dashboard.enable_donation_widget ?? true,
      })
      setNotificationSettings(notifConfig as NotificationSettings)
      setSecuritySettings({
        twoFactorAuth: sec.security_two_factor_auth ?? false,
        sessionTimeout: sec.security_session_timeout ?? 30,
        passwordExpiry: sec.security_password_expiry ?? 90,
        loginAttempts: sec.security_login_attempts ?? 5,
        auditLog: sec.security_audit_log ?? true,
      })

      const dataico = finance.finance_dataico_config ?? {}
      const siigo = finance.finance_siigo_config ?? {}

      financeForm.reset({
        ...finance,
        finance_dataico_config: {
          account_id: dataico.account_id ?? '',
          auth_token: dataico.auth_token ?? '',
          user_email: dataico.user_email ?? '',
        },
        finance_siigo_config: {
          username: siigo.username ?? '',
          access_key: siigo.access_key ?? '',
          invoice_document_id: siigo.invoice_document_id ?? 24446,
          purchase_document_id: siigo.purchase_document_id ?? 24446,
          seller_id: siigo.seller_id ?? 629,
          payment_id: siigo.payment_id ?? 567,
          tax_id: siigo.tax_id ?? 1234,
          product_code: siigo.product_code ?? 'SERV001',
          cost_center_id: siigo.cost_center_id,
          purchase_payment_id: siigo.purchase_payment_id ?? 567,
          purchase_seller_id: siigo.purchase_seller_id ?? 629,
          purchase_tax_id: siigo.purchase_tax_id ?? 1234,
          purchase_product_code: siigo.purchase_product_code ?? 'SERV001',
        },
      })

      if (siigo.username && siigo.access_key) {
        loadSiigoMetadata(siigo.purchase_document_id ? "FC" : "FV")
      }
    } catch (error) {
      toast({
        title: t("settings.messages.save_error"),
        description: t("settings.messages.load_error") + ": " + (error instanceof Error ? error.message : t("common.unknown_error")),
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    queueMicrotask(() => loadAllConfigurations())
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const onSubmitChurchSettings = async (data: ChurchSettingsFormData) => {
    try {
      await saveSettings(data)
      const color = data.app_primary_color ?? DEFAULT_PRIMARY_COLOR
      applyPrimaryColor(color)
      localStorage.setItem(LOCAL_STORAGE_COLOR_KEY, color)
      await refreshSettings()
      toast({ title: t("settings.messages.save_success"), description: t("settings.messages.church_updated") })
    } catch (error) {
      toast({ title: t("settings.messages.save_error"), description: (error instanceof Error ? error.message : t("common.unknown_error")), variant: "destructive" })
    }
  }

  const onSubmitMembershipSettings = async (data: MembershipFormData) => {
    try {
      await saveSettings(data)
      await refreshSettings()
      toast({ title: t("settings.messages.save_success"), description: t("settings.messages.membership_updated") })
    } catch (error) {
      toast({ title: t("settings.messages.save_error"), description: (error instanceof Error ? error.message : t("common.unknown_error")), variant: "destructive" })
    }
  }

  const onSubmitDashboardSettings = async (data: DashboardSettingsFormData) => {
    try {
      await saveSettings(data)
      await refreshSettings()
      toast({ title: t("settings.messages.save_success"), description: t("settings.messages.dashboard_updated") })
    } catch (error) {
      toast({ title: t("settings.messages.save_error"), description: (error instanceof Error ? error.message : t("common.unknown_error")), variant: "destructive" })
    }
  }

  const onSubmitFinanceSettings = async (data: FinanceFormData) => {
    try {
      await saveSettings(data)
      await refreshSettings()
      toast({ title: t("settings.messages.save_success"), description: t("settings.messages.finance_updated") })
    } catch (error) {
      toast({ title: t("settings.messages.save_error"), description: (error instanceof Error ? error.message : t("common.unknown_error")), variant: "destructive" })
    }
  }

  const handleSaveNotificationSettings = async () => {
    try {
      await saveSettings(notificationSettings)
      await refreshSettings()
      toast({ title: t("settings.messages.save_success"), description: t("settings.messages.notifications_updated") })
    } catch (error) {
      toast({ title: t("settings.messages.save_error"), description: (error instanceof Error ? error.message : t("common.unknown_error")), variant: "destructive" })
    }
  }

  const handleSaveSecuritySettings = async () => {
    try {
      await saveSettings({
        security_two_factor_auth: securitySettings.twoFactorAuth,
        security_session_timeout: securitySettings.sessionTimeout,
        security_password_expiry: securitySettings.passwordExpiry,
        security_login_attempts: securitySettings.loginAttempts,
        security_audit_log: securitySettings.auditLog,
      })
      await refreshSettings()
      toast({ title: t("settings.messages.save_success"), description: t("settings.messages.security_updated") })
    } catch (error) {
      toast({ title: t("settings.messages.save_error"), description: (error instanceof Error ? error.message : t("common.unknown_error")), variant: "destructive" })
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4" />
          <p>{t("settings.loading_config")}</p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col space-y-8 pb-10">
      <div className="flex flex-col gap-1">
        <h1 className="text-3xl font-bold tracking-tight">{t("settings.page_title")}</h1>
        <p className="text-muted-foreground">
          {t("settings.page_description")}
        </p>
      </div>

      <div className="flex flex-col space-y-8 lg:flex-row lg:space-x-12 lg:space-y-0">
        <aside className="lg:w-1/4 xl:w-1/5">
          <Tabs value={activeTab} onValueChange={setActiveTab} orientation="vertical" className="w-full">
            <div className="flex flex-col space-y-6">
              <div>
                <h2 className="mb-3 px-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground/60">
                  {t("settings.groups.general")}
                </h2>
                <TabsList className="flex flex-col h-auto w-full items-stretch justify-start bg-transparent p-0 space-y-1">
                  <TabsTrigger
                    value="church"
                    className="group justify-start px-4 py-2.5 h-auto w-full data-[state=active]:bg-primary/10 data-[state=active]:text-primary data-[state=active]:shadow-none hover:bg-muted transition-all border-l-2 border-transparent data-[state=active]:border-primary rounded-none rounded-r-md"
                  >
                    <Church className="mr-3 h-4 w-4 transition-colors group-data-[state=active]:text-primary" />
                    <span className="font-medium">{t("settings.tabs.church")}</span>
                  </TabsTrigger>
                  <TabsTrigger
                    value="membership"
                    className="group justify-start px-4 py-2.5 h-auto w-full data-[state=active]:bg-primary/10 data-[state=active]:text-primary data-[state=active]:shadow-none hover:bg-muted transition-all border-l-2 border-transparent data-[state=active]:border-primary rounded-none rounded-r-md"
                  >
                    <Users className="mr-3 h-4 w-4 transition-colors group-data-[state=active]:text-primary" />
                    <span className="font-medium">{t("settings.tabs.membership")}</span>
                  </TabsTrigger>
                  <TabsTrigger
                    value="dashboard"
                    className="group justify-start px-4 py-2.5 h-auto w-full data-[state=active]:bg-primary/10 data-[state=active]:text-primary data-[state=active]:shadow-none hover:bg-muted transition-all border-l-2 border-transparent data-[state=active]:border-primary rounded-none rounded-r-md"
                  >
                    <LayoutDashboard className="mr-3 h-4 w-4 transition-colors group-data-[state=active]:text-primary" />
                    <span className="font-medium">{t("settings.tabs.dashboard")}</span>
                  </TabsTrigger>
                </TabsList>
              </div>

              <div>
                <h2 className="mb-3 px-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground/60">
                  {t("settings.groups.finances")}
                </h2>
                <TabsList className="flex flex-col h-auto w-full items-stretch justify-start bg-transparent p-0 space-y-1">
                  <TabsTrigger
                    value="finance"
                    className="group justify-start px-4 py-2.5 h-auto w-full data-[state=active]:bg-primary/10 data-[state=active]:text-primary data-[state=active]:shadow-none hover:bg-muted transition-all border-l-2 border-transparent data-[state=active]:border-primary rounded-none rounded-r-md"
                  >
                    <CreditCard className="mr-3 h-4 w-4 transition-colors group-data-[state=active]:text-primary" />
                    <span className="font-medium">{t("settings.tabs.billing")}</span>
                  </TabsTrigger>
                </TabsList>
              </div>

              <div>
                <h2 className="mb-3 px-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground/60">
                  {t("settings.groups.communication")}
                </h2>
                <TabsList className="flex flex-col h-auto w-full items-stretch justify-start bg-transparent p-0 space-y-1">
                  <TabsTrigger
                    value="notifications"
                    className="group justify-start px-4 py-2.5 h-auto w-full data-[state=active]:bg-primary/10 data-[state=active]:text-primary data-[state=active]:shadow-none hover:bg-muted transition-all border-l-2 border-transparent data-[state=active]:border-primary rounded-none rounded-r-md"
                  >
                    <Bell className="mr-3 h-4 w-4 transition-colors group-data-[state=active]:text-primary" />
                    <span className="font-medium">{t("settings.tabs.notifications")}</span>
                  </TabsTrigger>
                  <TabsTrigger
                    value="smtp"
                    className="group justify-start px-4 py-2.5 h-auto w-full data-[state=active]:bg-primary/10 data-[state=active]:text-primary data-[state=active]:shadow-none hover:bg-muted transition-all border-l-2 border-transparent data-[state=active]:border-primary rounded-none rounded-r-md"
                  >
                    <Mail className="mr-3 h-4 w-4 transition-colors group-data-[state=active]:text-primary" />
                    <span className="font-medium">{t("settings.tabs.smtp")}</span>
                  </TabsTrigger>
                </TabsList>
              </div>

              <div>
                <h2 className="mb-3 px-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground/60">
                  Módulos
                </h2>
                <TabsList className="flex flex-col h-auto w-full items-stretch justify-start bg-transparent p-0 space-y-1">
                  <TabsTrigger
                    value="appointments"
                    className="group justify-start px-4 py-2.5 h-auto w-full data-[state=active]:bg-primary/10 data-[state=active]:text-primary data-[state=active]:shadow-none hover:bg-muted transition-all border-l-2 border-transparent data-[state=active]:border-primary rounded-none rounded-r-md"
                  >
                    <CalendarCog className="mr-3 h-4 w-4 transition-colors group-data-[state=active]:text-primary" />
                    <span className="font-medium">Citas</span>
                  </TabsTrigger>
                </TabsList>
              </div>

              <div>
                <h2 className="mb-3 px-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground/60">
                  {t("settings.groups.security_data")}
                </h2>
                <TabsList className="flex flex-col h-auto w-full items-stretch justify-start bg-transparent p-0 space-y-1">
                  <TabsTrigger
                    value="security"
                    className="group justify-start px-4 py-2.5 h-auto w-full data-[state=active]:bg-primary/10 data-[state=active]:text-primary data-[state=active]:shadow-none hover:bg-muted transition-all border-l-2 border-transparent data-[state=active]:border-primary rounded-none rounded-r-md"
                  >
                    <Shield className="mr-3 h-4 w-4 transition-colors group-data-[state=active]:text-primary" />
                    <span className="font-medium">{t("settings.tabs.security")}</span>
                  </TabsTrigger>
                </TabsList>
              </div>
            </div>
          </Tabs>
        </aside>

        <main className="flex-1 space-y-8">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="flex flex-col rounded-xl border bg-card p-4 shadow-xs transition-all hover:shadow-md">
              <span className="text-xs font-medium text-muted-foreground uppercase">{t("settings.stats.church")}</span>
              <span className="text-lg font-bold truncate mt-1">{churchAppName || t("settings.stats.loading")}</span>
            </div>
            <div className="flex flex-col rounded-xl border bg-card p-4 shadow-xs transition-all hover:shadow-md">
              <span className="text-xs font-medium text-muted-foreground uppercase">{t("settings.stats.plan")}</span>
              <span className="text-lg font-bold mt-1">Enterprise v1</span>
            </div>
            <div className="flex flex-col rounded-xl border bg-card p-4 shadow-xs transition-all hover:shadow-md">
              <span className="text-xs font-medium text-muted-foreground uppercase">{t("settings.stats.language")}</span>
              <span className="text-lg font-bold mt-1">{churchSystemLanguage === 'es' ? t("settings.stats.spanish") : t("settings.stats.english")}</span>
            </div>
            <div className="flex flex-col rounded-xl border bg-card p-4 shadow-xs transition-all hover:shadow-md">
              <span className="text-xs font-medium text-muted-foreground uppercase">{t("settings.stats.timezone")}</span>
              <span className="text-sm font-bold mt-1.5 truncate">{churchSystemTimezone}</span>
            </div>
          </div>

          <Tabs value={activeTab} className="w-full border-none p-0 shadow-none">
            <TabsContent value="church" className="mt-0 outline-hidden">
              <ChurchSettingsTab form={churchForm} onSubmit={onSubmitChurchSettings} />
            </TabsContent>

            <TabsContent value="membership" className="mt-0 outline-hidden">
              <MembershipSettingsTab form={membershipForm} onSubmit={onSubmitMembershipSettings} />
            </TabsContent>

            <TabsContent value="dashboard" className="mt-0 outline-hidden">
              <DashboardSettingsTab form={dashboardForm} onSubmit={onSubmitDashboardSettings} />
            </TabsContent>

            <TabsContent value="finance" className="mt-0 outline-hidden">
              <FinanceSettingsTab
                form={financeForm}
                onSubmit={onSubmitFinanceSettings}
                siigoMetadata={siigoMetadata}
                loadingSiigoMetadata={loadingSiigoMetadata}
                onLoadSiigoMetadata={() => loadSiigoMetadata("FC")}
                onLoadSiigoPaymentTypes={loadSiigoPaymentTypes}
              />
            </TabsContent>

            <TabsContent value="notifications" className="mt-0 outline-hidden">
              <NotificationsSettingsTab
                settings={notificationSettings}
                onChange={setNotificationSettings}
                onSave={handleSaveNotificationSettings}
              />
            </TabsContent>

            <TabsContent value="smtp" className="mt-0 outline-hidden">
              <SmtpSettingsTab />
            </TabsContent>

            <TabsContent value="appointments" className="mt-0 outline-hidden">
              <AppointmentsSettingsTab />
            </TabsContent>

            <TabsContent value="security" className="mt-0 outline-hidden">
              <SecuritySettingsTab
                settings={securitySettings}
                onChange={setSecuritySettings}
                onSave={handleSaveSecuritySettings}
              />
            </TabsContent>
          </Tabs>
        </main>
      </div>
    </div>
  )
}
