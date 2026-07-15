'use client'

import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { ChurchResource } from "@/modules/churches/types";
import { useEffect, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

import { useCommunicationTemplates } from "@/modules/communication-templates/hooks/useCommunicationTemplatesQueries";
import { Filters } from "@/modules/communication-templates/types";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod"
import {
  Form,
} from "@/components/ui/form"
import { useSaveChurchMetasMutation } from "@/modules/churches/hooks/useChurchConfigMutations";
import { useChurchMetas } from "@/modules/churches/hooks/useChurchesQueries";
import {
  churchConfigSchema,
  type ChurchConfigFormValues,
} from "@/modules/churches/validations/churcheValidation";
import GeneralFinancialForm from "@/modules/churches/components/forms/GeneralFinancialForm";
import MessagingSettingsForm from "@/modules/churches/components/forms/MessagingSettingsForm";
import EmailTemplatesForm from "@/modules/churches/components/forms/EmailTemplatesForm";
import { toast } from "sonner";

export default function DialogConfig(
  {
    showDialog,
    setShowDialogAction,
    church
  }: {
    showDialog: boolean,
    setShowDialogAction: (showDialog: boolean) => void,
    church: ChurchResource | null,
  }) {

  const filtersData: Filters = useMemo(() => ({
    search: '',
    page: 1,
    perPage: 20,
    church_id: church ? Number(church.id) : undefined,
  }), [church])

  const { data: templateData, isLoading: isLoadingTemplates } = useCommunicationTemplates(filtersData)
  const templates = useMemo(
    () => (templateData?.data || []).map((item) => ({ id: item.id, name: item.attributes.name })),
    [templateData]
  )

  const { data: metasData } = useChurchMetas(church?.id)

  const defaultValues: ChurchConfigFormValues = useMemo(() => {
    const metas = metasData?.metas ?? {}
    const getStr = (k: string): string => (metas[k] as string) ?? ''
    const getBool = (k: string): boolean => metas[k] === 'true' || metas[k] === '1'

    return {
      general: {
        website_url: getStr('website_url'),
        facebook_url: getStr('facebook_url'),
        instagram_url: getStr('instagram_url'),
        tiktok_url: getStr('tiktok_url'),
        youtube_url: getStr('youtube_url'),
        phone: getStr('phone'),
        currency: getStr('currency') || 'COP',
        cost_center: getStr('cost_center'),
        income_document: getStr('income_document'),
      },
      messaging: {
        enable_birthday_messages: getBool('enable_birthday_messages'),
        enable_service_reminders: getBool('enable_service_reminders'),
        enable_public_registration_members: getBool('enable_public_registration_members'),
        enable_welcome_message_new_members: getBool('enable_welcome_message_new_members'),
        enable_event_notifications: getBool('enable_event_notifications'),
        enable_news_notifications: getBool('enable_news_notifications'),
      },
      emails: {
        birthday_mail_template: getStr('birthday_mail_template'),
        service_reminders_mail_template: getStr('service_reminders_mail_template'),
        welcome_new_members_mail_template: getStr('welcome_new_members_mail_template'),
        new_event_mail_template: getStr('new_event_mail_template'),
        update_event_mail_template: getStr('update_event_mail_template'),
        cancelled_event_mail_template: getStr('cancelled_event_mail_template'),
        reminder_event_mail_template: getStr('reminder_event_mail_template'),
        news_mail_template: getStr('news_mail_template'),
      }
    }
  }, [metasData])

  const form = useForm<ChurchConfigFormValues>({
    resolver: zodResolver(churchConfigSchema),
    defaultValues,
    mode: 'onChange'
  })

  useEffect(() => {
    form.reset(defaultValues);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [church?.id, metasData]);

  const { mutateAsync: saveMetas, isPending } = useSaveChurchMetasMutation()

  const onSubmit = async (values: ChurchConfigFormValues) => {
    if (!church) {
      toast.error('No se encontró la iglesia seleccionada')
      return
    }

    const metas: Record<string, string> = {}

    const pushEntries = (obj: Record<string, unknown>) => {
      Object.entries(obj).forEach(([name, value]) => {
        if (value === undefined || value === null || value === '') return
        metas[name] = typeof value === 'boolean' ? (value ? '1' : '0') : String(value)
      })
    }

    pushEntries(values.general)
    pushEntries(values.messaging)
    pushEntries(values.emails)

    await saveMetas({ churchId: church.id, metas })
    setShowDialogAction(false)
  }

  return (
    <Dialog open={showDialog} onOpenChange={(show) => setShowDialogAction(show)}>
      <DialogContent className="sm:max-w-3xl max-h-[90vh] flex flex-col p-0 gap-0">
        <DialogHeader className="p-6 pb-4 border-b">
          <DialogTitle>Configuración de tu Iglesia</DialogTitle>
          <DialogDescription>
            {church?.attributes.name}
          </DialogDescription>
        </DialogHeader>

        <FormProvider {...form}>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col flex-1 overflow-hidden">
              <div className="flex-1 overflow-y-auto p-6 space-y-8">
                {/* Section 1 */}
                <div className="space-y-6">
                  <div>
                    <h3 className="text-lg font-semibold tracking-tight text-foreground">1. Configuración General y Mensajería</h3>
                    <p className="text-sm text-muted-foreground">Configura los datos del sitio web, finanzas e integraciones de mensajería.</p>
                  </div>

                  <div className="space-y-4 bg-card p-5 rounded-xl border border-border shadow-sm">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Generales y Financieras</h4>
                    <Separator className="opacity-50" />
                    <GeneralFinancialForm />
                  </div>

                  <div className="space-y-4 bg-card p-5 rounded-xl border border-border shadow-sm">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Funcionalidad y Mensajería</h4>
                    <Separator className="opacity-50" />
                    <MessagingSettingsForm />
                  </div>
                </div>

                <Separator />

                {/* Section 2 */}
                <div className="space-y-6">
                  <div>
                    <h3 className="text-lg font-semibold tracking-tight text-foreground">2. Plantillas de Correo Electrónico</h3>
                    <p className="text-sm text-muted-foreground">Define las plantillas de correo para notificaciones automáticas.</p>
                  </div>

                  <div className="space-y-4 bg-card p-5 rounded-xl border border-border shadow-sm">
                    <EmailTemplatesForm templates={templates} isLoading={isLoadingTemplates} />
                  </div>
                </div>
              </div>

              <DialogFooter className="p-6 border-t bg-muted/20 flex items-center justify-end gap-2">
                <DialogClose asChild>
                  <Button type="button" variant="outline">Cancelar</Button>
                </DialogClose>
                <Button type="submit" disabled={isPending}>
                  {isPending ? 'Guardando...' : 'Guardar Cambios'}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </FormProvider>
      </DialogContent>
    </Dialog>
  )
}
