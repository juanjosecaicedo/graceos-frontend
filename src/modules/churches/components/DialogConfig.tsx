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
import { Church } from "@/modules/churches/types";
import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";

import { Filters } from "@/types/communicationTemplates";
import { useCommunicationTemplates } from "@/hooks/queries/useCommunicationTemplates";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod"
import {
  Form,
} from "@/components/ui/form"
import { useSaveChurchMetasMutation } from "@/modules/churches/hooks/useChurchConfigMutations";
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
    church: Church | null,
  }) {


  const [currentStep, setCurrentStep] = useState(1);
  const [stepErrors, setStepErrors] = useState<Record<number, boolean>>({});

  const [filtersData, setFiltersData] = useState<Filters>({
    search: '',
    churchId: undefined,
    page: 1,
    perPage: 20,
  })

  useEffect(() => {
    setFiltersData((prevState) => {
      return {
        ...prevState,
        churchId: church?.id ?? undefined,
      }
    })
  }, [church])

  const { data: templateData, isLoading: isLoadingTemplates } = useCommunicationTemplates(filtersData)
  const templates = useMemo(() => templateData?.data || [], [templateData])

  // Build defaults from church.meta
  const defaultValues: ChurchConfigFormValues = useMemo(() => {

    const meta = church?.meta || ({} as any);

    const get = (k: string) => (meta?.[k]?.value ?? '') as string;
    const getStr = (k: string) => {
      const v = get(k);
      return typeof v === 'string' ? v : '';
    };
    const getBool = (k: string) => (meta?.[k]?.value === 'true' || meta?.[k]?.value === '1');

    return {
      general: {
        church_website_url: getStr('church_website_url'),
        default_currency: getStr('default_currency'),
        online_donation_link: getStr('online_donation_link'),
        siigo_cost_center_id: getStr('siigo_cost_center_id'),
        siigo_voucher_document_id: getStr('siigo_voucher_document_id'),
      },
      messaging: {
        enable_donation_receipt_sending: getBool('enable_donation_receipt_sending'),
        enable_sending_happy_birthday_messages: getBool('enable_sending_happy_birthday_messages'),
        enable_sending_service_reminder_messages: getBool('enable_sending_service_reminder_messages'),
        enable_public_registration: getBool('enable_public_registration'),
        enable_welcome_message_sending: getBool('enable_welcome_message_sending'),
      },
      emails: {
        birthday_email_template: getStr('birthday_email_template'),
        service_reminder_email_template: getStr('service_reminder_email_template'),
        church_welcome_email_template: getStr('church_welcome_email_template'),
        event_invitation_email_template: getStr('event_invitation_email_template'),
        general_notification_email_template: getStr('general_notification_email_template'),
        newsletter_email_template: getStr('newsletter_email_template'),
        donation_receipt_email_template: getStr('donation_receipt_email_template'),
      }
    }
  }, [church])

  const form = useForm<ChurchConfigFormValues>({
    resolver: zodResolver(churchConfigSchema),
    defaultValues,
    mode: 'onChange'
  })

  useEffect(() => {
    // Mantener el formulario controlado cuando cambie la iglesia/valores por defecto
    form.reset(defaultValues);
  }, [defaultValues]);

  const { mutateAsync: saveMetas, isPending } = useSaveChurchMetasMutation()

  const getCurrentStepKey = (): StepKey => steps[currentStep - 1].key as StepKey

  const validateCurrentStep = async () => {
    const key = getCurrentStepKey()
    // Trigger only fields of the active step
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
    // Flatten values to metas array
    const metas: Array<{ name: string; value: string; visible?: number }> = []

    const pushEntries = (obj: Record<string, any>) => {
      Object.entries(obj).forEach(([name, value]) => {
        if (value === undefined || value === null || value === '') return
        let v = value
        if (typeof value === 'boolean') v = value ? '1' : '0'
        metas.push({ name, value: String(v), visible: 1 })
      })
    }

    pushEntries(values.general as any)
    pushEntries(values.messaging as any)
    pushEntries(values.emails as any)

    if (!church) {
      toast.error('No se encontró la iglesia seleccionada')
      return
    }

    await saveMetas({ churchId: church?.id, metas })
    setShowDialogAction(false)
  }

  return (
    <Dialog open={showDialog} onOpenChange={(show) => setShowDialogAction(show)}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Configuración de tu Iglesia</DialogTitle>
          <DialogDescription>
            {church?.name}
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