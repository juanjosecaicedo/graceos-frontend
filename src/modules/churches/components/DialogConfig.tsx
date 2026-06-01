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

import {
  Stepper,
  StepperContent,
  StepperIndicator,
  StepperItem,
  StepperNav,
  StepperPanel,
  StepperTitle,
  StepperTrigger,
} from '@/components/ui/stepper';
import { ChurchResource } from "@/modules/churches/types";
import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";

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

const steps = [
  { key: 'general', title: 'Generales y Financieras' },
  { key: 'messaging', title: 'Funcionalidad y Mensajería' },
  { key: 'emails', title: 'Plantillas de Correo Electrónico' }
] as const;

type StepKey = typeof steps[number]['key']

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

  const [currentStep, setCurrentStep] = useState(1);
  const [stepErrors, setStepErrors] = useState<Record<number, boolean>>({});

  const [filtersData, setFiltersData] = useState<Filters>({
    search: '',
    church_id: undefined,
    page: 1,
    perPage: 20,
  })

  useEffect(() => {
    setFiltersData((prevState) => {
      return {
        ...prevState,
        church_id: church ? Number(church.id) : undefined,
      }
    })
  }, [church])

  const { data: templateData, isLoading: isLoadingTemplates } = useCommunicationTemplates(filtersData)
  const templates = useMemo(
    () => (templateData?.data || []).map((item) => ({ id: item.id, name: item.attributes.name })),
    [templateData]
  )

  const { data: metasData } = useChurchMetas(church?.id)
  const metas = metasData?.metas ?? {}

  const defaultValues: ChurchConfigFormValues = useMemo(() => {
    const getStr = (k: string): string => (metas[k] as string) ?? ''
    const getBool = (k: string): boolean => metas[k] === 'true' || metas[k] === '1'

    return {
      general: {
        website_url: getStr('website_url'),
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
  }, [metas])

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

  const getCurrentStepKey = (): StepKey => steps[currentStep - 1].key as StepKey

  const validateCurrentStep = async () => {
    const key = getCurrentStepKey()
    const fields = Object.keys(form.getValues(key as any)).map((n) => `${key}.${n}`)
    const ok = await form.trigger(fields as any)
    setStepErrors((prev) => ({ ...prev, [currentStep]: !ok }))
    return ok
  }

  const goNext = async () => {
    const ok = await validateCurrentStep()
    if (!ok) return
    setCurrentStep((s) => Math.min(s + 1, steps.length))
  }

  const goPrev = () => setCurrentStep((s) => Math.max(1, s - 1))

  const onSubmit = async (values: ChurchConfigFormValues) => {
    if (!church) {
      toast.error('No se encontró la iglesia seleccionada')
      return
    }

    const metas: Record<string, string> = {}

    const pushEntries = (obj: Record<string, any>) => {
      Object.entries(obj).forEach(([name, value]) => {
        if (value === undefined || value === null || value === '') return
        metas[name] = typeof value === 'boolean' ? (value ? '1' : '0') : String(value)
      })
    }

    pushEntries(values.general as any)
    pushEntries(values.messaging as any)
    pushEntries(values.emails as any)

    await saveMetas({ churchId: church.id, metas })
    setShowDialogAction(false)
  }

  return (
    <Dialog open={showDialog} onOpenChange={(show) => setShowDialogAction(show)}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Configuración de tu Iglesia</DialogTitle>
          <DialogDescription>
            {church?.attributes.name}
          </DialogDescription>
          <FormProvider {...form}>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)}>
                <Stepper value={currentStep} onValueChange={setCurrentStep} className="space-y-6">
                  <StepperNav className="gap-3.5 mb-4">
                    {steps.map((step, index) => {
                      const stepIndex = index + 1
                      const hasError = !!stepErrors[stepIndex]
                      return (
                        <StepperItem key={index} step={stepIndex} disabled={stepIndex > currentStep}
                          className="relative flex-1 items-start">
                          <StepperTrigger className="flex flex-col items-start justify-center gap-2 grow">
                            <StepperIndicator
                              className={`${hasError ? 'bg-destructive data-[state=active]:bg-destructive' : 'bg-border data-[state=active]:bg-primary'} rounded-full h-1 w-full`}
                            />
                            <div className="flex flex-col items-start gap-1">
                              <StepperTitle
                                className={`text-start font-semibold ${hasError ? 'text-destructive' : 'group-data-[state=inactive]/step:text-muted-foreground'}`}
                              >
                                {step.title}
                              </StepperTitle>
                            </div>
                          </StepperTrigger>
                        </StepperItem>
                      );
                    })}
                  </StepperNav>
                  <StepperPanel className="text-sm">
                    <StepperContent value={1} className="w-full">
                      <GeneralFinancialForm />
                    </StepperContent>
                    <StepperContent value={2} className="w-full">
                      <MessagingSettingsForm />
                    </StepperContent>
                    <StepperContent value={3} className="w-full">
                      <EmailTemplatesForm templates={templates} isLoading={isLoadingTemplates} />
                    </StepperContent>
                  </StepperPanel>
                  <DialogFooter className="pt-4">
                    <DialogClose type="button">Cancelar</DialogClose>
                    <div className="flex-1" />
                    {currentStep > 1 && (
                      <Button type="button" variant="secondary" onClick={goPrev}>Atrás</Button>
                    )}
                    {currentStep < steps.length && (
                      <Button type="button" onClick={goNext}>Continuar</Button>
                    )}
                    {currentStep === steps.length && (
                      <Button type="submit" disabled={isPending}>{isPending ? 'Guardando...' : 'Guardar'}</Button>
                    )}
                  </DialogFooter>
                </Stepper>
              </form>
            </Form>
          </FormProvider>
        </DialogHeader>
      </DialogContent>
    </Dialog>
  )
}
