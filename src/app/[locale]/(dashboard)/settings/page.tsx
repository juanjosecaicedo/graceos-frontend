"use client"

import { useState, useEffect } from "react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useToast } from "@/hooks/use-toast"
import { SettingApi } from "@/lib/setting-api"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import {
  getChurchSettingsSchema,
  servicesSchema,
  membershipSchema,
  getFinanceSchema,
  type ChurchSettingsFormData,
  type ServicesFormData,
  type MembershipFormData,
  type FinanceFormData,
  type SiigoMetadata,
  type NotificationSettings,
  type SecuritySettings,
} from "./schemas"
import { applyPrimaryColor, DEFAULT_PRIMARY_COLOR, LOCAL_STORAGE_COLOR_KEY } from "@/lib/color-utils"
import { Church, Users, CreditCard, Bell, Mail, Shield, Database } from "lucide-react"
import { ChurchSettingsTab } from "./components/church-settings-tab"
import { MembershipSettingsTab } from "./components/membership-settings-tab"
import { FinanceSettingsTab } from "./components/finance-settings-tab"
import { NotificationsSettingsTab } from "./components/notifications-settings-tab"
import { SmtpSettingsTab } from "./components/smtp-settings-tab"
import { SecuritySettingsTab } from "./components/security-settings-tab"
import { BackupSettingsTab } from "./components/backup-settings-tab"
import { useTranslation } from "@/context/i18n-context"

export default function SettingsPage() {
  const { t, locale } = useTranslation()
  const { toast } = useToast()
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState("church")

  const churchForm = useForm<ChurchSettingsFormData>({
    resolver: zodResolver(getChurchSettingsSchema(t)),
    defaultValues: {
      app_name: '',
      app_address: '',
      app_phone: '',
      app_email: '',
      app_website: '',
      app_logo: '',
      app_banner: '',
      system_timezone: 'America/Bogota',
      system_language: locale,
      app_primary_color: DEFAULT_PRIMARY_COLOR,
    },
  })

  const servicesForm = useForm<ServicesFormData>({
    resolver: zodResolver(servicesSchema(t)),
    defaultValues: {
      services_sunday_time: '10:00',
      services_midweek_time: '19:00',
      services_prayer_time: '06:00',
    },
  })

  const membershipForm = useForm<MembershipFormData>({
    resolver: zodResolver(membershipSchema(t)),
    defaultValues: {
      membership_auto_approve: false,
      membership_require_baptism: true,
      membership_min_age: 12,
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

  useEffect(() => {
    loadAllConfigurations()
  }, [])

  const loadAllConfigurations = async () => {
    try {
      setLoading(true)

      const [churchConfig, servicesConfig, membershipConfig, financeConfig, notifConfig, secConfig] = await Promise.all([
        SettingApi.getMultiple([
          'app_name', 'app_address', 'app_phone', 'app_email', 'app_favicon',
          'app_logo', 'app_banner', 'app_website', 'system_timezone', 'system_language',
          'media_gallery_folder', 'app_primary_color',
        ]),
        SettingApi.getServicesConfig(),
        SettingApi.getMultiple(['membership_auto_approve', 'membership_require_baptism', 'membership_min_age']),
        SettingApi.getMultiple([
          'finance_currency', 'finance_tithe_percentage', 'finance_enable_online_donations',
          'finance_billing_software', 'finance_dataico_config', 'finance_siigo_config',
        ]),
        SettingApi.getMultiple([
          'notifications_email_enabled', 'notifications_sms_enabled', 'notifications_whatsapp_enabled',
        ]),
        SettingApi.getMultiple([
          'security_two_factor_auth', 'security_session_timeout', 'security_password_expiry',
          'security_login_attempts', 'security_audit_log',
        ]),
      ])

      const savedColor = churchConfig.data?.app_primary_color ?? DEFAULT_PRIMARY_COLOR
      applyPrimaryColor(savedColor)
      localStorage.setItem(LOCAL_STORAGE_COLOR_KEY, savedColor)
      churchForm.reset({ ...churchConfig.data, app_primary_color: savedColor })
      servicesForm.reset(servicesConfig.data)
      membershipForm.reset(membershipConfig.data)
      setNotificationSettings(notifConfig.data)
      setSecuritySettings({
        twoFactorAuth: secConfig.data.security_two_factor_auth ?? false,
        sessionTimeout: secConfig.data.security_session_timeout ?? 30,
        passwordExpiry: secConfig.data.security_password_expiry ?? 90,
        loginAttempts: secConfig.data.security_login_attempts ?? 5,
        auditLog: secConfig.data.security_audit_log ?? true,
      })

      const dataico = financeConfig.data?.finance_dataico_config ?? {}
      const siigo = financeConfig.data?.finance_siigo_config ?? {}

      financeForm.reset({
        ...financeConfig.data,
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

  const loadSiigoMetadata = async (docType: string) => {
    try {
      setLoadingSiigoMetadata(true)
      const metadata = await SettingApi.getSiigoMetadata()
      let payments = []
      if (docType) {
        try {
          payments = await SettingApi.getSiigoMetadata('payment-types', { documentId: docType })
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
      const payments = await SettingApi.getSiigoMetadata('payment-types', { documentId: documentId.toString() })
      setSiigoMetadata(prev => ({ ...prev, paymentTypes: payments }))
    } catch (error) {
      console.error('Error loading Siigo payment types:', error)
    }
  }

  const onSubmitChurchSettings = async (data: ChurchSettingsFormData) => {
    try {
      const result = await SettingApi.setMultiple(data)
      if (!result.success) throw new Error('Failed to save')
      const color = data.app_primary_color ?? DEFAULT_PRIMARY_COLOR
      applyPrimaryColor(color)
      localStorage.setItem(LOCAL_STORAGE_COLOR_KEY, color)
      toast({ title: t("settings.messages.save_success"), description: t("settings.messages.church_updated") })
    } catch (error) {
      toast({ title: t("settings.messages.save_error"), description: (error instanceof Error ? error.message : t("common.unknown_error")), variant: "destructive" })
    }
  }

  const onSubmitServicesSettings = async (data: ServicesFormData) => {
    try {
      const result = await SettingApi.setMultiple(data)
      if (!result.success) throw new Error('Failed to save')
      toast({ title: t("settings.messages.save_success"), description: t("settings.messages.services_updated") })
    } catch (error) {
      toast({ title: t("settings.messages.save_error"), description: (error instanceof Error ? error.message : t("common.unknown_error")), variant: "destructive" })
    }
  }

  const onSubmitMembershipSettings = async (data: MembershipFormData) => {
    try {
      const result = await SettingApi.setMultiple(data)
      if (!result.success) throw new Error('Failed to save')
      toast({ title: t("settings.messages.save_success"), description: t("settings.messages.membership_updated") })
    } catch (error) {
      toast({ title: t("settings.messages.save_error"), description: (error instanceof Error ? error.message : t("common.unknown_error")), variant: "destructive" })
    }
  }

  const onSubmitFinanceSettings = async (data: FinanceFormData) => {
    try {
      const result = await SettingApi.setMultiple(data)
      if (!result.success) throw new Error('Failed to save')
      toast({ title: t("settings.messages.save_success"), description: t("settings.messages.finance_updated") })
    } catch (error) {
      toast({ title: t("settings.messages.save_error"), description: (error instanceof Error ? error.message : t("common.unknown_error")), variant: "destructive" })
    }
  }

  const handleSaveNotificationSettings = async () => {
    try {
      const result = await SettingApi.setMultiple(notificationSettings)
      if (!result.success) throw new Error('Failed to save')
      toast({ title: t("settings.messages.save_success"), description: t("settings.messages.notifications_updated") })
    } catch (error) {
      toast({ title: t("settings.messages.save_error"), description: (error instanceof Error ? error.message : t("common.unknown_error")), variant: "destructive" })
    }
  }

  const handleSaveSecuritySettings = async () => {
    try {
      const result = await SettingApi.setMultiple({
        security_two_factor_auth: securitySettings.twoFactorAuth,
        security_session_timeout: securitySettings.sessionTimeout,
        security_password_expiry: securitySettings.passwordExpiry,
        security_login_attempts: securitySettings.loginAttempts,
        security_audit_log: securitySettings.auditLog,
      })
      if (!result.success) throw new Error('Failed to save')
      toast({ title: t("settings.messages.save_success"), description: t("settings.messages.security_updated") })
    } catch (error) {
      toast({ title: t("settings.messages.save_error"), description: (error instanceof Error ? error.message : t("common.unknown_error")), variant: "destructive" })
    }
  }

  const handleBackupData = async () => {
    try {
      const backup = await SettingApi.createBackup()
      const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `church-backup-${new Date().toISOString().split('T')[0]}.json`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
      toast({ title: t("settings.messages.backup_created"), description: t("settings.messages.backup_downloaded") })
    } catch (error) {
      toast({ title: t("settings.messages.save_error"), description: (error instanceof Error ? error.message : t("common.unknown_error")), variant: "destructive" })
    }
  }

  const handleRestoreData = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return
    try {
      const backup = JSON.parse(await file.text())
      const result = await SettingApi.restoreBackup(backup)
      if (!result.success) throw new Error(result.message ?? 'Error al restaurar')
      toast({ title: t("settings.messages.restore_success"), description: result.message ?? t("settings.messages.restore_message") })
      await loadAllConfigurations()
    } catch (error) {
      toast({ title: t("settings.messages.save_error"), description: (error instanceof Error ? error.message : t("common.unknown_error")), variant: "destructive" })
    }
  }

  const handleInitializeDefaults = async () => {
    try {
      const result = await SettingApi.initializeDefaults()
      if (result.success) {
        toast({ title: t("settings.messages.defaults_restored"), description: t("settings.messages.restore_message") })
        await loadAllConfigurations()
      }
    } catch (error) {
      toast({ title: t("settings.messages.save_error"), description: (error instanceof Error ? error.message : t("common.unknown_error")), variant: "destructive" })
    }
  }

  const handleClearCache = async () => {
    try {
      const result = await SettingApi.clearCache()
      if (result.success) {
        toast({ title: t("settings.messages.cache_cleared"), description: t("settings.messages.cache_success") })
      }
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
                  <TabsTrigger
                    value="backup"
                    className="group justify-start px-4 py-2.5 h-auto w-full data-[state=active]:bg-primary/10 data-[state=active]:text-primary data-[state=active]:shadow-none hover:bg-muted transition-all border-l-2 border-transparent data-[state=active]:border-primary rounded-none rounded-r-md"
                  >
                    <Database className="mr-3 h-4 w-4 transition-colors group-data-[state=active]:text-primary" />
                    <span className="font-medium">{t("settings.tabs.backups")}</span>
                  </TabsTrigger>
                </TabsList>
              </div>
            </div>
          </Tabs>
        </aside>

        <main className="flex-1 space-y-8">
          {/* Quick Stats Cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="flex flex-col rounded-xl border bg-card p-4 shadow-sm transition-all hover:shadow-md">
              <span className="text-xs font-medium text-muted-foreground uppercase">{t("settings.stats.church")}</span>
              <span className="text-lg font-bold truncate mt-1">{churchForm.watch('app_name') || t("settings.stats.loading")}</span>
            </div>
            <div className="flex flex-col rounded-xl border bg-card p-4 shadow-sm transition-all hover:shadow-md">
              <span className="text-xs font-medium text-muted-foreground uppercase">{t("settings.stats.plan")}</span>
              <span className="text-lg font-bold mt-1">Enterprise v1</span>
            </div>
            <div className="flex flex-col rounded-xl border bg-card p-4 shadow-sm transition-all hover:shadow-md">
              <span className="text-xs font-medium text-muted-foreground uppercase">{t("settings.stats.language")}</span>
              <span className="text-lg font-bold mt-1">{churchForm.watch('system_language') === 'es' ? t("settings.stats.spanish") : t("settings.stats.english")}</span>
            </div>
            <div className="flex flex-col rounded-xl border bg-card p-4 shadow-sm transition-all hover:shadow-md">
              <span className="text-xs font-medium text-muted-foreground uppercase">{t("settings.stats.timezone")}</span>
              <span className="text-sm font-bold mt-1.5 truncate">{churchForm.watch('system_timezone')}</span>
            </div>
          </div>

          <Tabs value={activeTab} className="w-full border-none p-0 shadow-none">
            <TabsContent value="church" className="mt-0 outline-none">
              <ChurchSettingsTab form={churchForm} onSubmit={onSubmitChurchSettings} />
            </TabsContent>

            <TabsContent value="membership" className="mt-0 outline-none">
              <MembershipSettingsTab form={membershipForm} onSubmit={onSubmitMembershipSettings} />
            </TabsContent>

            <TabsContent value="finance" className="mt-0 outline-none">
              <FinanceSettingsTab
                form={financeForm}
                onSubmit={onSubmitFinanceSettings}
                siigoMetadata={siigoMetadata}
                loadingSiigoMetadata={loadingSiigoMetadata}
                onLoadSiigoMetadata={() => loadSiigoMetadata("FC")}
                onLoadSiigoPaymentTypes={loadSiigoPaymentTypes}
              />
            </TabsContent>

            <TabsContent value="notifications" className="mt-0 outline-none">
              <NotificationsSettingsTab
                settings={notificationSettings}
                onChange={setNotificationSettings}
                onSave={handleSaveNotificationSettings}
              />
            </TabsContent>

            <TabsContent value="smtp" className="mt-0 outline-none">
              <SmtpSettingsTab />
            </TabsContent>

            <TabsContent value="security" className="mt-0 outline-none">
              <SecuritySettingsTab
                settings={securitySettings}
                onChange={setSecuritySettings}
                onSave={handleSaveSecuritySettings}
              />
            </TabsContent>

            <TabsContent value="backup" className="mt-0 outline-none">
              <BackupSettingsTab
                onBackup={handleBackupData}
                onRestore={handleRestoreData}
                onInitializeDefaults={handleInitializeDefaults}
                onClearCache={handleClearCache}
              />
            </TabsContent>
          </Tabs>
        </main>
      </div>
    </div>
  )
}
