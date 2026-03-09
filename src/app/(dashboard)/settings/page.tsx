"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"
import {
  Church,
  Bell,
  Shield,
  Database,
  Download,
  Users,
  DollarSign,
  AlertCircle,
  MailsIcon
} from "lucide-react"
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { useToast } from "@/hooks/use-toast"
import { SettingApi } from "@/lib/setting-api"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { z } from "zod"
import SmtpForm from "@/app/(dashboard)/settings/smtp-form";
import TestSmtp from "@/app/(dashboard)/settings/test-smtp";
import { Base64File, FileDropzone } from "@/components/forms/FileDropzone";
import { FolderSelector } from "@/modules/storage-manager/components/folder-selector"

// Esquemas de validación
const churchSettingsSchema = z.object({
  'app_name': z.string().min(1, "El nombre de la iglesia es requerido"),
  'app_address': z.string().optional(),
  'app_phone': z.string().optional(),
  'app_logo': z.string().optional(),
  'app_banner': z.string().optional(),
  'app_email': z.string().email("Email inválido").optional().or(z.literal("")),
  'app_website': z.string().url("URL inválida").optional().or(z.literal("")),
  'system_timezone': z.string(),
  'system_language': z.string(),
  'media_gallery_folder': z.number().min(1, "La carpeta de la galeria es requerida"),
})

const servicesSchema = z.object({
  'services_sunday_time': z.string(),
  'services_midweek_time': z.string(),
  'services_prayer_time': z.string(),
})

const membershipSchema = z.object({
  'membership_auto_approve': z.boolean(),
  'membership_require_baptism': z.boolean(),
  'membership_min_age': z.number().min(0).max(100),
})

const financeSchema = z.object({
  'finance_currency': z.string(),
  'finance_tithe_percentage': z.number().min(0).max(100, 'Porcentaje de diezmo debe estar entre 0 y 100'),
  'finance_enable_online_donations': z.boolean(),
  'finance_billing_software': z.string(),
  'finance_dataico_config': z.object({
    account_id: z.string().optional(),
    auth_token: z.string().optional(),
    user_email: z.string().email().optional().or(z.literal("")),
  }).optional(),
  finance_siigo_config: z.object({
    username: z.string().optional(),
    access_key: z.string().optional(),
    invoice_document_id: z.number().optional(),
    purchase_document_id: z.number().optional(),
    seller_id: z.number().optional(),
    payment_id: z.number().optional(),
    tax_id: z.number().optional(),
    product_code: z.string().optional(),
    cost_center_id: z.number().optional(),
    purchase_payment_id: z.number().optional(),
    purchase_seller_id: z.number().optional(),
    purchase_tax_id: z.number().optional(),
    purchase_product_code: z.string().optional(),
  }).optional(),

}).superRefine((data, ctx) => {
  if (data.finance_billing_software === 'dataico') {
    // Validar account_id
    if (!data.finance_dataico_config?.account_id || data.finance_dataico_config.account_id.trim() === '') {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "El Account ID es requerido para Dataico",
        path: ["finance_dataico_config", "account_id"]
      });
    }

    // Validar auth_token
    if (!data.finance_dataico_config?.auth_token || data.finance_dataico_config.auth_token.trim() === '') {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "El Auth Token es requerido para Dataico",
        path: ["finance_dataico_config", "auth_token"]
      });
    }

    // Validar user_email
    if (!data.finance_dataico_config?.user_email || data.finance_dataico_config.user_email.trim() === '') {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "El Email es requerido para Dataico",
        path: ["finance_dataico_config", "user_email"]
      });
    }
  }
  if (data.finance_billing_software === 'siigo') {
    // Validar username
    if (!data.finance_siigo_config?.username || data.finance_siigo_config.username.trim() === '') {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "El Username es requerido para Siigo",
        path: ["finance_siigo_config", "username"]
      });
    }
    // Validar access_key
    if (!data.finance_siigo_config?.access_key || data.finance_siigo_config.access_key.trim() === '') {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "El Access Key es requerido para Siigo",
        path: ["finance_siigo_config", "access_key"]
      });
    }
  }
})

type ChurchSettingsFormData = z.infer<typeof churchSettingsSchema>
type ServicesFormData = z.infer<typeof servicesSchema>
type MembershipFormData = z.infer<typeof membershipSchema>
type FinanceFormData = z.infer<typeof financeSchema>

export default function SettingsPage() {
  const { toast } = useToast()
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState("church")

  // Form para información de la iglesia
  const churchForm = useForm<ChurchSettingsFormData>({
    resolver: zodResolver(churchSettingsSchema),
    defaultValues: {
      'app_name': '',
      'app_address': '',
      'app_phone': '',
      'app_email': '',
      'app_website': '',
      'app_logo': '',
      'app_banner': '',
      'system_timezone': 'America/Bogota',
      'system_language': 'es',
    },
  })

  // Form para servicios
  const servicesForm = useForm<ServicesFormData>({
    resolver: zodResolver(servicesSchema),
    defaultValues: {
      'services_sunday_time': '10:00',
      'services_midweek_time': '19:00',
      'services_prayer_time': '06:00',
    },
  })

  // Form para membresía
  const membershipForm = useForm<MembershipFormData>({
    resolver: zodResolver(membershipSchema),
    defaultValues: {
      'membership_auto_approve': false,
      'membership_require_baptism': true,
      'membership_min_age': 12,
    },
  })

  // Form para finanzas
  const financeForm = useForm<FinanceFormData>({
    resolver: zodResolver(financeSchema),
    defaultValues: {
      'finance_currency': 'COP',
      'finance_tithe_percentage': 10,
      'finance_enable_online_donations': false,
      'finance_billing_software': 'dataico',
      'finance_dataico_config': {
        account_id: '',
        auth_token: '',
        user_email: '',
      },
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
      }
    },
  })

  // Estados para configuraciones adicionales
  const [notificationSettings, setNotificationSettings] = useState({
    'notifications_email_enabled': true,
    'notifications_sms_enabled': false,
    'notifications_whatsapp_enabled': false,
  })

  const [securitySettings, setSecuritySettings] = useState({
    twoFactorAuth: false,
    sessionTimeout: 30,
    passwordExpiry: 90,
    loginAttempts: 5,
    auditLog: true,
  })
  // Estados para metadata de Siigo
  const [siigoMetadata, setSiigoMetadata] = useState<{
    documentTypes: any[];
    users: any[];
    taxes: any[];
    paymentTypes: any[];
    items: any[];
    costCenters: any[];
  }>({
    documentTypes: [],
    users: [],
    taxes: [],
    paymentTypes: [],
    items: [],
    costCenters: [],
  });

  const [loadingSiigoMetadata, setLoadingSiigoMetadata] = useState(false)

  // Cargar configuraciones al inicializar
  useEffect(() => {
    loadAllConfigurations()
  }, [])

  const loadAllConfigurations = async () => {
    try {
      setLoading(true)

      // Cargar configuraciones de la iglesia y sistema
      const churchKeys = [
        'app_name',
        'app_address',
        'app_phone',
        'app_email',
        'app_favicon',
        'app_logo',
        'app_banner',
        'app_website',
        'system_timezone',
        'system_language',
        'media_gallery_folder'
      ]
      const churchConfig = await SettingApi.getMultiple(churchKeys)
      churchForm.reset(churchConfig.data)

      // Cargar configuraciones de servicios
      const servicesConfig = await SettingApi.getServicesConfig()
      servicesForm.reset(servicesConfig.data)

      // Cargar configuraciones de membresía
      const membershipKeys = [
        'membership_auto_approve', 'membership_require_baptism', 'membership_min_age'
      ]
      const membershipConfig = await SettingApi.getMultiple(membershipKeys)
      membershipForm.reset(membershipConfig.data)

      // Cargar configuraciones de finanzas
      const financeKeys = [
        'finance_currency', 'finance_tithe_percentage', 'finance_enable_online_donations',
        'finance_billing_software', 'finance_dataico_config', 'finance_siigo_config',
      ]
      const financeConfig = await SettingApi.getMultiple(financeKeys)
      const finance_dataico_config = financeConfig.data?.finance_dataico_config || {}
      const finance_siigo_config = financeConfig.data?.finance_siigo_config || {}

      financeForm.reset({
        ...financeConfig.data,
        finance_dataico_config: {
          account_id: finance_dataico_config?.account_id || '',
          auth_token: finance_dataico_config?.auth_token || '',
          user_email: finance_dataico_config?.user_email || '',
        },
        finance_siigo_config: {
          username: finance_siigo_config?.username || '',
          access_key: finance_siigo_config?.access_key || '',
          invoice_document_id: finance_siigo_config?.invoice_document_id || 24446,
          purchase_document_id: finance_siigo_config?.purchase_document_id || 24446,
          seller_id: finance_siigo_config?.seller_id || 629,
          payment_id: finance_siigo_config?.payment_id || 567,
          tax_id: finance_siigo_config?.tax_id || 1234,
          product_code: finance_siigo_config?.product_code || 'SERV001',
          cost_center_id: finance_siigo_config?.cost_center_id || undefined,
          purchase_payment_id: finance_siigo_config?.purchase_payment_id || 567,
          purchase_seller_id: finance_siigo_config?.purchase_seller_id || 629,
          purchase_tax_id: finance_siigo_config?.purchase_tax_id || 1234,
          purchase_product_code: finance_siigo_config?.purchase_product_code || 'SERV001',
        },
      })

      // Si Siigo está configurado, cargar metadata
      if (finance_siigo_config?.username && finance_siigo_config?.access_key) {
        loadSiigoMetadata(finance_siigo_config?.purchase_document_id ? "FC" : "FV");
      }

      // Cargar configuraciones de notificaciones
      const notificationKeys = [
        'notifications_email_enabled', 'notifications_sms_enabled', 'notifications_whatsapp_enabled'
      ]
      const notifConfig = await SettingApi.getMultiple(notificationKeys)
      setNotificationSettings(notifConfig.data)

    } catch (error) {
      console.error('Error loading configurations:', error)
      toast({
        title: "Error",
        description: "No se pudieron cargar las configuraciones: " + (error instanceof Error ? error.message : 'Error desconocido'),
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
      // Si no viene documentId, intentamos obtenerlo del form
      const currentDocId = docType

      if (currentDocId) {
        try {
          payments = await SettingApi.getSiigoMetadata('payment-types', { documentId: docType })
        } catch (e) {
          console.error('Error fetching initial payment types:', e)
        }
      }

      setSiigoMetadata({
        documentTypes: metadata.documentTypes || [],
        users: metadata.users || [],
        taxes: metadata.taxes || [],
        paymentTypes: payments || [],
        items: metadata.items || [],
        costCenters: metadata.costCenters || [],
      })
    } catch (error) {
      console.error('Error loading Siigo metadata:', error)
    } finally {
      setLoadingSiigoMetadata(false)
    }
  }

  // Wrapper para el botón que ignora el evento de click
  const handleLoadMetadataClick = () => {
    loadSiigoMetadata("FC")
  }

  const loadSiigoPaymentTypes = async (documentId: number) => {
    try {
      const payments = await SettingApi.getSiigoMetadata('payment-types', { documentId: documentId.toString() })
      setSiigoMetadata(prev => ({ ...prev, paymentTypes: payments }))
    } catch (error) {
      console.error('Error loading Siigo payment types:', error)
    }
  }

  // Handlers para guardar configuraciones
  const onSubmitChurchSettings = async (data: ChurchSettingsFormData) => {
    try {
      const result = await SettingApi.setMultiple(data)
      if (result.success) {
        toast({
          title: "Configuración guardada",
          description: "La información de la iglesia ha sido actualizada.",
        })
      } else {
        throw new Error('Failed to save')
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Hubo un problema al guardar la configuración: " + (error instanceof Error ? error.message : 'Error desconocido'),
        variant: "destructive",
      })
    }
  }

  const onSubmitServicesSettings = async (data: ServicesFormData) => {
    try {
      const result = await SettingApi.setMultiple(data)
      if (result.success) {
        toast({
          title: "Horarios actualizados",
          description: "Los horarios de servicios han sido guardados.",
        })
      } else {
        throw new Error('Failed to save')
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Error al guardar los horarios de servicios: " + (error instanceof Error ? error.message : 'Error desconocido'),
        variant: "destructive",
      })
    }
  }

  const onSubmitMembershipSettings = async (data: MembershipFormData) => {
    try {
      const result = await SettingApi.setMultiple(data)
      if (result.success) {
        toast({
          title: "Configuración de membresía actualizada",
          description: "Las configuraciones de membresía han sido guardadas.",
        })
      } else {
        throw new Error('Failed to save')
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Error al guardar la configuración de membresía: " + (error instanceof Error ? error.message : 'Error desconocido'),
        variant: "destructive",
      })
    }
  }

  const onSubmitFinanceSettings = async (data: FinanceFormData) => {
    try {
      const result = await SettingApi.setMultiple(data)
      if (result.success) {
        toast({
          title: "Configuración financiera actualizada",
          description: "Las configuraciones financieras han sido guardadas.",
        })
      } else {
        throw new Error('Failed to save')
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Error al guardar la configuración financiera: " + (error instanceof Error ? error.message : 'Error desconocido'),
        variant: "destructive",
      })
    }
  }

  const handleSaveNotificationSettings = async () => {
    try {
      const result = await SettingApi.setMultiple(notificationSettings)
      if (result.success) {
        toast({
          title: "Notificaciones configuradas",
          description: "La configuración de notificaciones ha sido guardada.",
        })
      } else {
        throw new Error('Failed to save')
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Error al guardar la configuración de notificaciones: " + (error instanceof Error ? error.message : 'Error desconocido'),
        variant: "destructive",
      })
    }
  }

  const handleSaveSecuritySettings = () => {
    // Nota: Para configuraciones de seguridad podrías necesitar un endpoint específico
    toast({
      title: "Configuración de seguridad guardada",
      description: "Las configuraciones de seguridad han sido actualizadas.",
    })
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

      toast({
        title: "Backup creado",
        description: "El respaldo ha sido descargado exitosamente.",
      })
    } catch (error) {
      toast({
        title: "Error",
        description: "Error al crear el respaldo: " + (error instanceof Error ? error.message : 'Error desconocido'),
        variant: "destructive",
      })
    }
  }

  const handleRestoreData = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    try {
      const text = await file.text()
      const backup = JSON.parse(text)

      const result = await SettingApi.restoreBackup(backup)

      if (result.success) {
        toast({
          title: "Restauración exitosa",
          description: result.message || "Las configuraciones han sido restauradas.",
        })
        // Recargar configuraciones
        await loadAllConfigurations()
      } else {
        throw new Error(result.message || 'Error al restaurar')
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Error al restaurar el respaldo: " + (error instanceof Error ? error.message : 'Error desconocido'),
        variant: "destructive",
      })
    }
  }

  const handleInitializeDefaults = async () => {
    try {
      const result = await SettingApi.initializeDefaults()
      if (result.success) {
        toast({
          title: "Valores restaurados",
          description: "Los valores por defecto han sido restaurados.",
        })
        await loadAllConfigurations()
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Error al restaurar valores por defecto: " + (error instanceof Error ? error.message : 'Error desconocido'),
        variant: "destructive",
      })
    }
  }

  const handleClearCache = async () => {
    try {
      const result = await SettingApi.clearCache()
      if (result.success) {
        toast({
          title: "Cache limpiado",
          description: "El cache ha sido limpiado exitosamente.",
        })
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Error al limpiar el cache: " + (error instanceof Error ? error.message : 'Error desconocido'),
        variant: "destructive",
      })
    }
  }

  const financeSoftwareOptions = [
    { label: 'Dataico', value: 'dataico', imageUrl: "https://app.dataico.com/svg/dataico-logo.svg", disabled: false },
    {
      label: 'Siigo',
      value: 'siigo',
      imageUrl: "https://www.siigo.com/_next/static/media/logo-slogan.0859d43c.webp",
      disabled: false
    },
  ]

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p>Cargando configuraciones...</p>
        </div>
      </div>
    )
  }

  console.log(churchForm.formState.errors)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Configuración del Sistema</h1>
        <p className="text-muted-foreground">Gestiona la configuración general de la iglesia y el sistema</p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-9">
          <TabsTrigger value="church">Iglesia</TabsTrigger>
          <TabsTrigger value="membership">Membresía</TabsTrigger>
          <TabsTrigger value="finance">Finanzas</TabsTrigger>
          <TabsTrigger value="notifications">Notificaciones</TabsTrigger>
          <TabsTrigger value="smtp">SMTP</TabsTrigger>
          <TabsTrigger value="security">Seguridad</TabsTrigger>
          <TabsTrigger value="backup">Respaldo</TabsTrigger>
        </TabsList>

        <TabsContent value="church" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Church className="h-5 w-5" />
                <span>Información de la Iglesia</span>
              </CardTitle>
              <CardDescription>Configura la información básica de tu iglesia</CardDescription>
            </CardHeader>
            <CardContent>
              <Form {...churchForm}>
                <form onSubmit={churchForm.handleSubmit(onSubmitChurchSettings)} className="space-y-4">
                  <div className="grid gap-4 md:grid-cols-2">
                    <FormField
                      control={churchForm.control}
                      name="app_name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Nombre de la Iglesia</FormLabel>
                          <FormControl>
                            <Input placeholder="Nombre de la iglesia" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={churchForm.control}
                      name="app_email"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Email de Contacto</FormLabel>
                          <FormControl>
                            <Input type="email" placeholder="correo@iglesia.org" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={churchForm.control}
                    name="app_address"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Dirección</FormLabel>
                        <FormControl>
                          <Textarea placeholder="Dirección completa de la iglesia..." rows={3} {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="grid gap-4 md:grid-cols-2">
                    <FormField
                      control={churchForm.control}
                      name="app_phone"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Teléfono</FormLabel>
                          <FormControl>
                            <Input placeholder="Número de teléfono" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={churchForm.control}
                      name="app_website"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Sitio Web</FormLabel>
                          <FormControl>
                            <Input placeholder="https://www.iglesia.org" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="grid gap-4 md:grid-cols-2">
                    <FormField
                      control={churchForm.control}
                      name="system_timezone"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Zona Horaria</FormLabel>
                          <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent className="max-h-[300px]">
                              <SelectItem value="UTC">UTC (GMT+0)</SelectItem>

                              {/* Americas */}
                              <SelectItem value="America/Bogota">Colombia (GMT-5)</SelectItem>
                              <SelectItem value="America/Mexico_City">México (GMT-6)</SelectItem>
                              <SelectItem value="America/Lima">Perú (GMT-5)</SelectItem>
                              <SelectItem value="America/Buenos_Aires">Argentina (GMT-3)</SelectItem>
                              <SelectItem value="America/Santiago">Chile (GMT-3)</SelectItem>
                              <SelectItem value="America/Caracas">Venezuela (GMT-4)</SelectItem>
                              <SelectItem value="America/Panama">Panamá (GMT-5)</SelectItem>
                              <SelectItem value="America/Costa_Rica">Costa Rica (GMT-6)</SelectItem>
                              <SelectItem value="America/Guatemala">Guatemala (GMT-6)</SelectItem>
                              <SelectItem value="America/Tegucigalpa">Honduras (GMT-6)</SelectItem>
                              <SelectItem value="America/Managua">Nicaragua (GMT-6)</SelectItem>
                              <SelectItem value="America/El_Salvador">El Salvador (GMT-6)</SelectItem>
                              <SelectItem value="America/New_York">Nueva York (GMT-5)</SelectItem>
                              <SelectItem value="America/Chicago">Chicago (GMT-6)</SelectItem>
                              <SelectItem value="America/Denver">Denver (GMT-7)</SelectItem>
                              <SelectItem value="America/Los_Angeles">Los Ángeles (GMT-8)</SelectItem>

                              {/* Europe */}
                              <SelectItem value="Europe/Madrid">Madrid (GMT+1)</SelectItem>
                              <SelectItem value="Europe/London">Londres (GMT+0)</SelectItem>
                              <SelectItem value="Europe/Paris">París (GMT+1)</SelectItem>
                              <SelectItem value="Europe/Rome">Roma (GMT+1)</SelectItem>
                              <SelectItem value="Europe/Berlin">Berlín (GMT+1)</SelectItem>

                              {/* Asia */}
                              <SelectItem value="Asia/Tokyo">Tokio (GMT+9)</SelectItem>
                              <SelectItem value="Asia/Seoul">Seúl (GMT+9)</SelectItem>
                              <SelectItem value="Asia/Dubai">Dubái (GMT+4)</SelectItem>
                              <SelectItem value="Asia/Manila">Manila (GMT+8)</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={churchForm.control}
                      name="system_language"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Idioma</FormLabel>
                          <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="es">Español</SelectItem>
                              <SelectItem value="en">English</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <div className="grid gap-4 md:grid-cols-3">
                    <div>
                      <FileDropzone
                        label="Selecione un logo"
                        accept="image/png,image/jpeg"
                        maxSizeMB={100}
                        value={churchForm.getValues('app_logo')}
                        onFileSelect={(file: Base64File | null) => {
                          churchForm.setValue('app_logo', file ? file.base64 : '')
                        }}
                      />
                    </div>
                    <div className="col-span-2">
                      <FileDropzone
                        label="Selecione un banner"
                        accept="image/png,image/jpeg"
                        maxSizeMB={100}
                        value={churchForm.getValues('app_banner')}
                        onFileSelect={(file: Base64File | null) => {
                          churchForm.setValue('app_banner', file ? file.base64 : '')
                        }}
                      />
                    </div>
                  </div>

                  <FormField
                    control={churchForm.control}
                    name="media_gallery_folder"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Carpetas de medios *</FormLabel>
                        <FormControl>
                          <FolderSelector
                            value={field.value ? field.value.toString() : ''}
                            onValueChange={(value) => {
                              field.onChange(parseInt(value))
                            }}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <Button type="submit" disabled={churchForm.formState.isSubmitting}>
                    {churchForm.formState.isSubmitting ? "Guardando..." : "Guardar Configuración"}
                  </Button>
                </form>
              </Form>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="membership" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Users className="h-5 w-5" />
                <span>Configuración de Membresía</span>
              </CardTitle>
              <CardDescription>Configura las reglas y políticas de membresía</CardDescription>
            </CardHeader>
            <CardContent>
              <Form {...membershipForm}>
                <form onSubmit={membershipForm.handleSubmit(onSubmitMembershipSettings)} className="space-y-6">
                  <div className="space-y-4">
                    <FormField
                      control={membershipForm.control}
                      name="membership_auto_approve"
                      render={({ field }) => (
                        <FormItem className="flex items-center justify-between">
                          <div className="space-y-0.5">
                            <FormLabel>Aprobación Automática de Miembros</FormLabel>
                            <p className="text-sm text-muted-foreground">
                              Los nuevos miembros serán aprobados automáticamente
                            </p>
                          </div>
                          <FormControl>
                            <Switch
                              checked={field.value}
                              onCheckedChange={field.onChange}
                            />
                          </FormControl>
                        </FormItem>
                      )}
                    />

                    <Separator />

                    <FormField
                      control={membershipForm.control}
                      name="membership_require_baptism"
                      render={({ field }) => (
                        <FormItem className="flex items-center justify-between">
                          <div className="space-y-0.5">
                            <FormLabel>Requerir Bautismo</FormLabel>
                            <p className="text-sm text-muted-foreground">
                              El bautismo es requerido para membresía completa
                            </p>
                          </div>
                          <FormControl>
                            <Switch
                              checked={field.value}
                              onCheckedChange={field.onChange}
                            />
                          </FormControl>
                        </FormItem>
                      )}
                    />

                    <Separator />

                    <FormField
                      control={membershipForm.control}
                      name="membership_min_age"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Edad Mínima para Membresía</FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              min="0"
                              max="100"
                              {...field}
                              onChange={(e) => field.onChange(Number(e.target.value))}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <Button type="submit" disabled={membershipForm.formState.isSubmitting}>
                    {membershipForm.formState.isSubmitting ? "Guardando..." : "Guardar Configuración"}
                  </Button>
                </form>
              </Form>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="finance" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <DollarSign className="h-5 w-5" />
                <span>Configuración Financiera</span>
              </CardTitle>
              <CardDescription>Configura las opciones financieras y de donación</CardDescription>
            </CardHeader>
            <CardContent>
              <Form {...financeForm}>
                <form onSubmit={financeForm.handleSubmit(onSubmitFinanceSettings)} className="space-y-6">
                  <div className="grid gap-4 md:grid-cols-2">
                    <FormField
                      control={financeForm.control}
                      name="finance_currency"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Moneda</FormLabel>
                          <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl>
                              <SelectTrigger className="w-full">
                                <SelectValue placeholder="Seleccionar Moneda" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="COP">Peso Colombiano (COP)</SelectItem>
                              <SelectItem value="USD">Dólar Americano (USD)</SelectItem>
                              <SelectItem value="MXN">Peso Mexicano (MXN)</SelectItem>
                              <SelectItem value="EUR">Euro (EUR)</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={financeForm.control}
                      name="finance_tithe_percentage"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Porcentaje de Diezmo Sugerido (%)</FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              min="0"
                              max="100"
                              {...field}
                              onChange={(e) => field.onChange(Number(e.target.value))}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <Separator />

                  <FormField
                    control={financeForm.control}
                    name="finance_enable_online_donations"
                    render={({ field }) => (
                      <FormItem className="flex items-center justify-between">
                        <div className="space-y-0.5">
                          <FormLabel>Habilitar Donaciones en Línea</FormLabel>
                          <p className="text-sm text-muted-foreground">
                            Permitir que los miembros realicen donaciones a través del sistema
                          </p>
                        </div>
                        <FormControl>
                          <Switch
                            checked={field.value}
                            onCheckedChange={field.onChange}
                          />
                        </FormControl>
                      </FormItem>
                    )}
                  />

                  <Separator />
                  <h2>Configuracion de facturación</h2>
                  <FormField
                    control={financeForm.control}
                    name="finance_billing_software"
                    render={({ field }) => (
                      <FormItem>
                        <div className="space-y-0.5">
                          <FormLabel>Software de Facturación</FormLabel>
                        </div>

                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger className="w-full">
                              <SelectValue placeholder="Seleccionar Software" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {financeSoftwareOptions.map(option => (
                              <SelectItem key={option.value} value={option.value}
                                disabled={option.disabled} {...(option.disabled && { 'aria-disabled': true })}>
                                <img width={25} src={option.imageUrl} alt={option.label} className="h-4 w-4" />{' '}
                                <span>{option.label}</span>
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>

                        <FormMessage />
                        <FormDescription>
                          Seleccione el software de facturación que desea utilizar
                        </FormDescription>
                      </FormItem>
                    )}
                  />

                  {financeForm.watch('finance_billing_software') === 'dataico' && (
                    <Card className="border-blue-200 bg-blue-50/50">
                      <CardHeader>
                        <CardTitle className="text-base">Configuración de Dataico</CardTitle>
                        <CardDescription>
                          Complete los datos de su cuenta Dataico
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <FormField
                          control={financeForm.control}
                          name="finance_dataico_config.account_id"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Account ID *</FormLabel>
                              <FormControl>
                                <Input
                                  placeholder="Ingrese su Account ID de Dataico"
                                  {...field}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={financeForm.control}
                          name="finance_dataico_config.auth_token"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Auth Token *</FormLabel>
                              <FormControl>
                                <Input
                                  type="password"
                                  placeholder="Ingrese su Auth Token de Dataico"
                                  {...field}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={financeForm.control}
                          name="finance_dataico_config.user_email"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Email de Usuario *</FormLabel>
                              <FormControl>
                                <Input
                                  type="email"
                                  placeholder="email@ejemplo.com"
                                  {...field}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </CardContent>
                    </Card>
                  )}

                  {financeForm.watch('finance_billing_software') === 'siigo' && (
                    <Card className="border-blue-200 bg-blue-50/50">
                      <CardHeader>
                        <CardTitle className="text-base">Configuración de Siigo</CardTitle>
                        <CardDescription>
                          Complete los datos de su cuenta Siigo
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="grid gap-4 md:grid-cols-2">
                          <FormField
                            control={financeForm.control}
                            name="finance_siigo_config.username"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Usuario *</FormLabel>
                                <FormControl>
                                  <Input
                                    placeholder="Ingrese su Usuario de Siigo"
                                    {...field}
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />

                          <FormField
                            control={financeForm.control}
                            name="finance_siigo_config.access_key"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Clave de Acceso *</FormLabel>
                                <FormControl>
                                  <Input
                                    type="password"
                                    placeholder="Ingrese su Clave de Acceso de Siigo"
                                    {...field}
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>

                        <div className="flex justify-end">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={handleLoadMetadataClick}
                            disabled={loadingSiigoMetadata || !financeForm.watch('finance_siigo_config.username') || !financeForm.watch('finance_siigo_config.access_key')}
                          >
                            {loadingSiigoMetadata ? "Cargando..." : "Cargar opciones de Siigo"}
                          </Button>
                        </div>

                        {siigoMetadata.documentTypes.length > 0 && (
                          <>
                            <Separator />
                            <div className="space-y-6">
                              <div className="grid gap-4 md:grid-cols-2 mt-2">
                                <FormField
                                  control={financeForm.control}
                                  name="finance_siigo_config.cost_center_id"
                                  render={({ field }) => (
                                    <FormItem>
                                      <FormLabel>Centro de Costo (General)</FormLabel>
                                      <Select onValueChange={(val) => field.onChange(parseInt(val))} value={field.value?.toString()}>
                                        <FormControl>
                                          <SelectTrigger>
                                            <SelectValue placeholder="Seleccione Centro de Costo" />
                                          </SelectTrigger>
                                        </FormControl>
                                        <SelectContent>
                                          {siigoMetadata.costCenters.map(cc => (
                                            <SelectItem key={cc.id} value={cc.id.toString()}>
                                              {cc.name} ({cc.id})
                                            </SelectItem>
                                          ))}
                                        </SelectContent>
                                      </Select>
                                      <FormMessage />
                                    </FormItem>
                                  )}
                                />
                              </div>

                              <div className="space-y-4 pt-2">
                                <h3 className="text-sm font-semibold text-blue-800 border-b border-blue-100 pb-1">Configuración para Facturación (Ventas)</h3>
                                <div className="grid gap-4 md:grid-cols-3">
                                  <FormField
                                    control={financeForm.control}
                                    name="finance_siigo_config.invoice_document_id"
                                    render={({ field }) => (
                                      <FormItem>
                                        <FormLabel>Doc. Facturas (Ventas)</FormLabel>
                                        <Select
                                          onValueChange={(val) => {
                                            field.onChange(parseInt(val));
                                            loadSiigoPaymentTypes(parseInt(val));
                                          }}
                                          value={field.value?.toString()}
                                        >
                                          <FormControl>
                                            <SelectTrigger>
                                              <SelectValue placeholder="Doc. Facturas" />
                                            </SelectTrigger>
                                          </FormControl>
                                          <SelectContent>
                                            {siigoMetadata.documentTypes.filter(d => d.type === 'FV').map(doc => (
                                              <SelectItem key={doc.id} value={doc.id.toString()}>
                                                {doc.name} ({doc.id})
                                              </SelectItem>
                                            ))}
                                          </SelectContent>
                                        </Select>
                                        <FormMessage />
                                      </FormItem>
                                    )}
                                  />
                                  <FormField
                                    control={financeForm.control}
                                    name="finance_siigo_config.seller_id"
                                    render={({ field }) => (
                                      <FormItem>
                                        <FormLabel>Vendedor</FormLabel>
                                        <Select onValueChange={(val) => field.onChange(parseInt(val))} value={field.value?.toString()}>
                                          <FormControl>
                                            <SelectTrigger>
                                              <SelectValue placeholder="Seleccione Vendedor" />
                                            </SelectTrigger>
                                          </FormControl>
                                          <SelectContent>
                                            {siigoMetadata.users.map(user => (
                                              <SelectItem key={user.id} value={user.id.toString()}>
                                                {user.first_name} {user.last_name}
                                              </SelectItem>
                                            ))}
                                          </SelectContent>
                                        </Select>
                                        <FormMessage />
                                      </FormItem>
                                    )}
                                  />
                                  <FormField
                                    control={financeForm.control}
                                    name="finance_siigo_config.payment_id"
                                    render={({ field }) => (
                                      <FormItem>
                                        <FormLabel>Método de Pago</FormLabel>
                                        <Select onValueChange={(val) => field.onChange(parseInt(val))} value={field.value?.toString()}>
                                          <FormControl>
                                            <SelectTrigger>
                                              <SelectValue placeholder="Seleccione Pago" />
                                            </SelectTrigger>
                                          </FormControl>
                                          <SelectContent>
                                            {siigoMetadata.paymentTypes.map(p => (
                                              <SelectItem key={p.id} value={p.id.toString()}>
                                                {p.name}
                                              </SelectItem>
                                            ))}
                                          </SelectContent>
                                        </Select>
                                        <FormMessage />
                                      </FormItem>
                                    )}
                                  />
                                </div>
                                <div className="grid gap-4 md:grid-cols-2">
                                  <FormField
                                    control={financeForm.control}
                                    name="finance_siigo_config.tax_id"
                                    render={({ field }) => (
                                      <FormItem>
                                        <FormLabel>Impuesto por Defecto (Ventas)</FormLabel>
                                        <Select onValueChange={(val) => field.onChange(parseInt(val))} value={field.value?.toString()}>
                                          <FormControl>
                                            <SelectTrigger>
                                              <SelectValue placeholder="Seleccione Impuesto" />
                                            </SelectTrigger>
                                          </FormControl>
                                          <SelectContent>
                                            {siigoMetadata.taxes.map(t => (
                                              <SelectItem key={t.id} value={t.id.toString()}>
                                                {t.name} ({t.percentage}%)
                                              </SelectItem>
                                            ))}
                                          </SelectContent>
                                        </Select>
                                        <FormMessage />
                                      </FormItem>
                                    )}
                                  />
                                  <FormField
                                    control={financeForm.control}
                                    name="finance_siigo_config.product_code"
                                    render={({ field }) => (
                                      <FormItem>
                                        <FormLabel>Producto/Servicio (Ventas)</FormLabel>
                                        <Select onValueChange={field.onChange} value={field.value}>
                                          <FormControl>
                                            <SelectTrigger>
                                              <SelectValue placeholder="Seleccione Item" />
                                            </SelectTrigger>
                                          </FormControl>
                                          <SelectContent>
                                            {siigoMetadata.items.map(item => (
                                              <SelectItem key={item.code} value={item.code}>
                                                {item.name} ({item.code})
                                              </SelectItem>
                                            ))}
                                          </SelectContent>
                                        </Select>
                                        <FormMessage />
                                      </FormItem>
                                    )}
                                  />
                                </div>
                              </div>

                              <div className="space-y-4 pt-2">
                                <h3 className="text-sm font-semibold text-blue-800 border-b border-blue-100 pb-1">Configuración para Gastos (Compras)</h3>
                                <div className="grid gap-4 md:grid-cols-3">
                                  <FormField
                                    control={financeForm.control}
                                    name="finance_siigo_config.purchase_document_id"
                                    render={({ field }) => (
                                      <FormItem>
                                        <FormLabel>Doc. Facturas (Compras)</FormLabel>
                                        <Select onValueChange={(val) => {
                                          field.onChange(parseInt(val));
                                          loadSiigoPaymentTypes(parseInt(val));
                                        }} value={field.value?.toString()}>
                                          <FormControl>
                                            <SelectTrigger>
                                              <SelectValue placeholder="Doc. Compras" />
                                            </SelectTrigger>
                                          </FormControl>
                                          <SelectContent>
                                            {siigoMetadata.documentTypes.filter(d => d.type === 'FC').map(doc => (
                                              <SelectItem key={doc.id} value={doc.id.toString()}>
                                                {doc.name} ({doc.id})
                                              </SelectItem>
                                            ))}
                                          </SelectContent>
                                        </Select>
                                        <FormMessage />
                                      </FormItem>
                                    )}
                                  />
                                  <FormField
                                    control={financeForm.control}
                                    name="finance_siigo_config.purchase_seller_id"
                                    render={({ field }) => (
                                      <FormItem>
                                        <FormLabel>Responsable (Compras)</FormLabel>
                                        <Select onValueChange={(val) => field.onChange(parseInt(val))} value={field.value?.toString()}>
                                          <FormControl>
                                            <SelectTrigger>
                                              <SelectValue placeholder="Seleccione Responsable" />
                                            </SelectTrigger>
                                          </FormControl>
                                          <SelectContent>
                                            {siigoMetadata.users.map(user => (
                                              <SelectItem key={user.id} value={user.id.toString()}>
                                                {user.first_name} {user.last_name}
                                              </SelectItem>
                                            ))}
                                          </SelectContent>
                                        </Select>
                                        <FormMessage />
                                      </FormItem>
                                    )}
                                  />
                                  <FormField
                                    control={financeForm.control}
                                    name="finance_siigo_config.purchase_payment_id"
                                    render={({ field }) => (
                                      <FormItem>
                                        <FormLabel>Método de Pago (Compras)</FormLabel>
                                        <Select onValueChange={(val) => field.onChange(parseInt(val))} value={field.value?.toString()}>
                                          <FormControl>
                                            <SelectTrigger>
                                              <SelectValue placeholder="Seleccione Pago" />
                                            </SelectTrigger>
                                          </FormControl>
                                          <SelectContent>
                                            {/* Aquí podríamos filtrar pagos para compras si fuera necesario, por ahora usamos los mismos del metadata general */}
                                            {siigoMetadata.paymentTypes.map(p => (
                                              <SelectItem key={p.id} value={p.id.toString()}>
                                                {p.name}
                                              </SelectItem>
                                            ))}
                                          </SelectContent>
                                        </Select>
                                        <FormMessage />
                                      </FormItem>
                                    )}
                                  />
                                </div>
                                <div className="grid gap-4 md:grid-cols-2">
                                  <FormField
                                    control={financeForm.control}
                                    name="finance_siigo_config.purchase_tax_id"
                                    render={({ field }) => (
                                      <FormItem>
                                        <FormLabel>Impuesto por Defecto (Compras)</FormLabel>
                                        <Select onValueChange={(val) => field.onChange(parseInt(val))} value={field.value?.toString()}>
                                          <FormControl>
                                            <SelectTrigger>
                                              <SelectValue placeholder="Seleccione Impuesto" />
                                            </SelectTrigger>
                                          </FormControl>
                                          <SelectContent>
                                            {siigoMetadata.taxes.map(t => (
                                              <SelectItem key={t.id} value={t.id.toString()}>
                                                {t.name} ({t.percentage}%)
                                              </SelectItem>
                                            ))}
                                          </SelectContent>
                                        </Select>
                                        <FormMessage />
                                      </FormItem>
                                    )}
                                  />
                                  <FormField
                                    control={financeForm.control}
                                    name="finance_siigo_config.purchase_product_code"
                                    render={({ field }) => (
                                      <FormItem>
                                        <FormLabel>Producto/Servicio (Compras)</FormLabel>
                                        <Select onValueChange={field.onChange} value={field.value}>
                                          <FormControl>
                                            <SelectTrigger>
                                              <SelectValue placeholder="Seleccione Item" />
                                            </SelectTrigger>
                                          </FormControl>
                                          <SelectContent>
                                            {siigoMetadata.items.map(item => (
                                              <SelectItem key={item.code} value={item.code}>
                                                {item.name} ({item.code})
                                              </SelectItem>
                                            ))}
                                          </SelectContent>
                                        </Select>
                                        <FormMessage />
                                      </FormItem>
                                    )}
                                  />
                                </div>
                              </div>
                            </div>
                          </>
                        )}
                      </CardContent>
                    </Card>
                  )}

                  <Button type="submit" disabled={financeForm.formState.isSubmitting}>
                    {financeForm.formState.isSubmitting ? "Guardando..." : "Guardar Configuración"}
                  </Button>
                </form>
              </Form>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="notifications" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Bell className="h-5 w-5" />
                <span>Configuración de Notificaciones</span>
              </CardTitle>
              <CardDescription>Personaliza cómo y cuándo recibir notificaciones</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Notificaciones por Email</Label>
                    <p className="text-sm text-muted-foreground">
                      Recibe notificaciones importantes por correo electrónico
                    </p>
                  </div>
                  <Switch
                    checked={notificationSettings['notifications_email_enabled']}
                    onCheckedChange={(checked) =>
                      setNotificationSettings({
                        ...notificationSettings,
                        'notifications_email_enabled': checked
                      })
                    }
                  />
                </div>

                <Separator />

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Notificaciones SMS</Label>
                    <p className="text-sm text-muted-foreground">Recibe mensajes de texto para eventos importantes</p>
                  </div>
                  <Switch
                    checked={notificationSettings['notifications_sms_enabled']}
                    onCheckedChange={(checked) =>
                      setNotificationSettings({
                        ...notificationSettings,
                        'notifications_sms_enabled': checked
                      })
                    }
                  />
                </div>

                <Separator />

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Notificaciones WhatsApp</Label>
                    <p className="text-sm text-muted-foreground">
                      Recibe notificaciones a través de WhatsApp
                    </p>
                  </div>
                  <Switch
                    checked={notificationSettings['notifications_whatsapp_enabled']}
                    onCheckedChange={(checked) =>
                      setNotificationSettings({
                        ...notificationSettings,
                        'notifications_whatsapp_enabled': checked
                      })
                    }
                  />
                </div>
              </div>

              <Button onClick={handleSaveNotificationSettings}>Guardar Configuración</Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="smtp" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <MailsIcon className="h-5 w-5" />
                <span>Configuración SMTP</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-2 gap-10">
                <SmtpForm />
                <TestSmtp />
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="security" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Shield className="h-5 w-5" />
                <span>Configuración de Seguridad</span>
              </CardTitle>
              <CardDescription>Configura las opciones de seguridad del sistema</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Autenticación de Dos Factores</Label>
                    <p className="text-sm text-muted-foreground">Añade una capa extra de seguridad a tu cuenta</p>
                  </div>
                  <Switch
                    checked={securitySettings.twoFactorAuth}
                    onCheckedChange={(checked) => setSecuritySettings({ ...securitySettings, twoFactorAuth: checked })}
                  />
                </div>

                <Separator />

                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="sessionTimeout">Tiempo de Sesión (minutos)</Label>
                    <Input
                      id="sessionTimeout"
                      type="number"
                      value={securitySettings.sessionTimeout}
                      onChange={(e) =>
                        setSecuritySettings({ ...securitySettings, sessionTimeout: Number.parseInt(e.target.value) })
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="passwordExpiry">Expiración de Contraseña (días)</Label>
                    <Input
                      id="passwordExpiry"
                      type="number"
                      value={securitySettings.passwordExpiry}
                      onChange={(e) =>
                        setSecuritySettings({ ...securitySettings, passwordExpiry: Number.parseInt(e.target.value) })
                      }
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="loginAttempts">Intentos de Login Permitidos</Label>
                  <Input
                    id="loginAttempts"
                    type="number"
                    value={securitySettings.loginAttempts}
                    onChange={(e) =>
                      setSecuritySettings({ ...securitySettings, loginAttempts: Number.parseInt(e.target.value) })
                    }
                    className="w-32"
                  />
                </div>

                <Separator />

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Registro de Auditoría</Label>
                    <p className="text-sm text-muted-foreground">
                      Mantener un registro de todas las actividades del sistema
                    </p>
                  </div>
                  <Switch
                    checked={securitySettings.auditLog}
                    onCheckedChange={(checked) => setSecuritySettings({ ...securitySettings, auditLog: checked })}
                  />
                </div>
              </div>

              <Button onClick={handleSaveSecuritySettings}>Guardar Configuración</Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="backup" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Database className="h-5 w-5" />
                <span>Respaldo y Recuperación</span>
              </CardTitle>
              <CardDescription>Gestiona los respaldos de datos del sistema</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-6 md:grid-cols-2">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Crear Respaldo</CardTitle>
                    <CardDescription>Genera un respaldo completo de todas las configuraciones</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Button onClick={handleBackupData} className="w-full">
                      <Download className="mr-2 h-4 w-4" />
                      Crear Respaldo de Configuraciones
                    </Button>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Restaurar Configuraciones</CardTitle>
                    <CardDescription>Restaura configuraciones desde un archivo de respaldo</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <Input
                      type="file"
                      accept=".json"
                      onChange={handleRestoreData}
                    />
                    <p className="text-sm text-muted-foreground">
                      Selecciona un archivo de respaldo JSON para restaurar las configuraciones
                    </p>
                  </CardContent>
                </Card>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Validación de Configuración</CardTitle>
                  <CardDescription>Estado actual de la configuración del sistema</CardDescription>
                </CardHeader>
                <CardContent>
                  <ConfigValidationComponent />
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Configuraciones Predefinidas</CardTitle>
                  <CardDescription>Gestiona las configuraciones del sistema</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex flex-wrap gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleInitializeDefaults}
                    >
                      Restaurar Valores por Defecto
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleClearCache}
                    >
                      Limpiar Cache
                    </Button>
                  </div>

                  <div className="text-sm text-muted-foreground">
                    <p>Gestiona la configuración del sistema y valores por defecto</p>
                  </div>
                </CardContent>
              </Card>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}

// Componente para mostrar el estado de validación
function ConfigValidationComponent() {
  const [validation, setValidation] = useState<{
    isComplete: boolean;
    missingFields: string[];
    warnings: string[];
  } | null>(null)
  const [loading, setLoading] = useState(false)
  const { toast } = useToast()

  const checkValidation = async () => {
    setLoading(true)
    try {
      const result = await SettingApi.validateChurchSetup()
      setValidation(result)
    } catch (error) {
      console.error('Error validating configuration:', error)
      toast({
        title: "Error",
        description: "Error al validar configuración: " + (error instanceof Error ? error.message : 'Error desconocido'),
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    checkValidation()
  }, [])

  if (loading) {
    return (
      <div className="text-center py-4">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2"></div>
        <p className="text-sm text-muted-foreground">Validando configuración...</p>
      </div>
    )
  }

  if (!validation) {
    return (
      <div className="text-center py-4">
        <Button onClick={checkValidation} variant="outline">
          <AlertCircle className="mr-2 h-4 w-4" />
          Validar Configuración
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h4 className="font-medium">Estado de la Configuración</h4>
        <Badge variant={validation.isComplete ? "default" : "destructive"}>
          {validation.isComplete ? "Completa" : "Incompleta"}
        </Badge>
      </div>

      {validation.missingFields.length > 0 && (
        <div className="p-4 border border-red-200 rounded-lg bg-red-50">
          <h5 className="font-medium text-red-800 mb-2">Campos Requeridos Faltantes:</h5>
          <ul className="list-disc list-inside text-sm text-red-700">
            {validation.missingFields.map((field, index) => (
              <li key={index}>{field}</li>
            ))}
          </ul>
        </div>
      )}

      {validation.warnings.length > 0 && (
        <div className="p-4 border border-yellow-200 rounded-lg bg-yellow-50">
          <h5 className="font-medium text-yellow-800 mb-2">Advertencias:</h5>
          <ul className="list-disc list-inside text-sm text-yellow-700">
            {validation.warnings.map((warning, index) => (
              <li key={index}>{warning}</li>
            ))}
          </ul>
        </div>
      )}

      {validation.isComplete && validation.warnings.length === 0 && (
        <div className="p-4 border border-green-200 rounded-lg bg-green-50">
          <p className="text-green-800 font-medium">✅ La configuración está completa y sin problemas</p>
        </div>
      )}

      <Button onClick={checkValidation} variant="outline" size="sm">
        <AlertCircle className="mr-2 h-4 w-4" />
        Volver a Validar
      </Button>
    </div>
  )
}