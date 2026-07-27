'use client'

import { useEffect, useMemo } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { FormProvider, useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { Skeleton } from "@/components/ui/skeleton"
import { Button } from "@/components/ui/button"
import { Form } from "@/components/ui/form"
import { useCommunicationTemplates } from "@/modules/communication-templates/hooks/useCommunicationTemplatesQueries"
import { Filters as TemplateFilters } from "@/modules/communication-templates/types"
import { useSaveChurchMetasMutation } from "@/modules/churches/hooks/useChurchConfigMutations"
import { useChurchMetas } from "@/modules/churches/hooks/useChurchesQueries"
import {
  churchConfigSchema,
  type ChurchConfigFormValues,
} from "@/modules/churches/validations/churcheValidation"
import GeneralFinancialForm from "@/modules/churches/components/forms/GeneralFinancialForm"
import MessagingSettingsForm from "@/modules/churches/components/forms/MessagingSettingsForm"
import EmailTemplatesForm from "@/modules/churches/components/forms/EmailTemplatesForm"
import { useTranslation } from "@/context/i18n-context"
import { toast } from "sonner"

interface ChurchConfigFormProps {
  churchId: string | number
}

export function ChurchConfigForm({ churchId }: ChurchConfigFormProps) {
  const router = useRouter()
  const { t } = useTranslation()

  const filtersData: TemplateFilters = useMemo(() => ({
    search: '',
    page: 1,
    perPage: 20,
    church_id: Number(churchId),
  }), [churchId])

  const { data: templateData, isLoading: isLoadingTemplates } = useCommunicationTemplates(filtersData)
  const templates = useMemo(
    () => (templateData?.data || []).map((item) => ({ id: item.id, name: item.attributes.name })),
    [templateData]
  )

  const { data: metasData, isLoading: metasLoading } = useChurchMetas(churchId)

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
  }, [churchId, metasData]);

  const { mutateAsync: saveMetas, isPending } = useSaveChurchMetasMutation()

  const onSubmit = async (values: ChurchConfigFormValues) => {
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

    try {
      await saveMetas({ churchId, metas })
      router.push(`/churches/${churchId}`)
      router.refresh()
    } catch (error) {
      toast.error(t("churches.config.save_error"), {
        description: error instanceof Error ? error.message : undefined,
      })
    }
  }

  if (metasLoading) {
    return (
      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-64" />
          <Skeleton className="h-4 w-80 mt-1" />
        </CardHeader>
        <CardContent className="space-y-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-10 w-full" />
          ))}
        </CardContent>
      </Card>
    )
  }

  return (
    <FormProvider {...form}>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>{t("churches.config.section1_title")}</CardTitle>
              <CardDescription>{t("churches.config.section1_desc")}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4 bg-muted/30 p-5 rounded-xl border border-border">
                <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  {t("churches.config.group_general")}
                </h4>
                <Separator className="opacity-50" />
                <GeneralFinancialForm />
              </div>


            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>{t("churches.config.section2_title")}</CardTitle>
              <CardDescription>{t("churches.config.section2_desc")}</CardDescription>
            </CardHeader>
            <CardContent>
              <EmailTemplatesForm templates={templates} isLoading={isLoadingTemplates} />
            </CardContent>
          </Card>

          <div className="flex items-center justify-end gap-2">
            <Button type="button" variant="outline" asChild>
              <Link href={`/churches/${churchId}`}>{t("churches.config.btn_cancel")}</Link>
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending ? t("churches.config.btn_saving") : t("churches.config.btn_save")}
            </Button>
          </div>
        </form>
      </Form>
    </FormProvider>
  )
}
