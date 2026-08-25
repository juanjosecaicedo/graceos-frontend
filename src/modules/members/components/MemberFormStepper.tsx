"use client"

import { useState, useMemo } from "react"
import { useForm, FormProvider, type Path, type Resolver } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Button } from "@/components/ui/button"
import { Form } from "@/components/ui/form"
import {
  Stepper,
  StepperContent,
  StepperIndicator,
  StepperItem,
  StepperNav,
  StepperPanel,
  StepperTitle,
  StepperTrigger,
} from "@/components/ui/stepper"
import PersonalInfoForm from "./forms/PersonalInfoForm"
import MinisterialInfoForm from "./forms/MinisterialInfoForm"
import EmploymentInfoForm from "./forms/EmploymentInfoForm"
import AdditionalInfoForm from "./forms/AdditionalInfoForm"
import { getMemberFormSchema, type MemberFormValues } from "../validations/memberFormValidation"
import { DEFAULT_COLOR } from "@/lib/utils"
import { useTranslation } from "@/context/i18n-context"

interface MemberFormStepperProps {
  initialData?: Partial<MemberFormValues>
  onSubmit: (data: MemberFormValues) => Promise<void>
  isSubmitting?: boolean
  submitButtonText?: string
  isPublic?: boolean
}

export default function MemberFormStepper({
  initialData,
  onSubmit,
  isSubmitting = false,
  submitButtonText,
  isPublic = false
}: MemberFormStepperProps) {
  const { t } = useTranslation()
  const [currentStep, setCurrentStep] = useState(1)
  const [stepErrors, setStepErrors] = useState<Record<number, boolean>>({})

  type StepKey = 'personal' | 'ministerial' | 'employment' | 'additional'

  const steps = useMemo(() => {
    const allSteps: { key: StepKey; title: string }[] = [
      { key: 'personal', title: t("members.form_stepper.personal") },
      { key: 'ministerial', title: t("members.form_stepper.ministerial") },
      { key: 'employment', title: t("members.form_stepper.employment") },
      { key: 'additional', title: t("members.form_stepper.additional") }
    ]
    return isPublic ? allSteps.filter((step) => step.key !== 'employment') : allSteps
  }, [isPublic, t])

  // Build default values
  const defaultValues = useMemo(() => ({
    personal: {
      firstName: initialData?.personal?.firstName || "",
      lastName: initialData?.personal?.lastName || "",
      documentType: initialData?.personal?.documentType,
      documentNumber: initialData?.personal?.documentNumber || "",
      email: initialData?.personal?.email || "",
      phone: initialData?.personal?.phone || "",
      address: initialData?.personal?.address || "",
      birthDate: initialData?.personal?.birthDate || "",
      gender: initialData?.personal?.gender,
      maritalStatus: initialData?.personal?.maritalStatus,
      color: initialData?.personal?.color || DEFAULT_COLOR,
      churchId: initialData?.personal?.churchId ?? null,
    },
    ministerial: {
      membershipDate: initialData?.ministerial?.membershipDate || new Date().toISOString().split("T")[0],
      baptized: initialData?.ministerial?.baptized ?? false,
      baptismDate: initialData?.ministerial?.baptismDate || "",
      spiritualLevel: initialData?.ministerial?.spiritualLevel || "new_believer",
      isPastor: initialData?.ministerial?.isPastor ?? false,
      skills: initialData?.ministerial?.skills || [],
      availability: initialData?.ministerial?.availability || "",
    },
    employment: {
      isEmployee: initialData?.employment?.isEmployee ?? false,
      employeeId: initialData?.employment?.employeeId || "",
      position: initialData?.employment?.position || "",
      department: initialData?.employment?.department || "",
      hireDate: initialData?.employment?.hireDate || "",
      salary: initialData?.employment?.salary || "",
      employmentStatus: initialData?.employment?.employmentStatus,
    },
    additional: {
      emergencyContact: initialData?.additional?.emergencyContact || { name: "", phone: "", relationship: "" },
      status: initialData?.additional?.status || "active",
      notes: initialData?.additional?.notes || "",
    },
  }), [initialData])

  const formSchema = useMemo(() => getMemberFormSchema(t), [t])

  const form = useForm<MemberFormValues>({
    resolver: zodResolver(formSchema) as Resolver<MemberFormValues>,
    defaultValues,
    mode: 'onChange'
  })

  const getCurrentStepKey = (): StepKey => steps[currentStep - 1].key as StepKey

  const flattenFieldKeys = (obj: Record<string, unknown>, prefix: string): string[] =>
    Object.keys(obj).flatMap((key) => {
      const val = obj[key]
      const fullKey = `${prefix}.${key}`
      if (val !== null && typeof val === 'object' && !Array.isArray(val)) {
        return flattenFieldKeys(val as Record<string, unknown>, fullKey)
      }
      return [fullKey]
    })

  const validateCurrentStep = async () => {
    const key = getCurrentStepKey()
    const fields = flattenFieldKeys(form.getValues(key) as Record<string, unknown>, key)
    const ok = await form.trigger(fields as Path<MemberFormValues>[])
    setStepErrors((prev) => ({ ...prev, [currentStep]: !ok }))
    return ok
  }

  const goNext = async () => {
    const ok = await validateCurrentStep()
    if (!ok) return
    setCurrentStep((s) => Math.min(s + 1, steps.length))
  }

  const goPrev = () => setCurrentStep((s) => Math.max(1, s - 1))

  const handleSubmit = async (values: MemberFormValues) => {
    await onSubmit(values)
  }

  return (
    <FormProvider {...form}>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(handleSubmit)}>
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
              {steps.map((step, index) => {
                const stepIndex = index + 1
                return (
                  <StepperContent key={step.key} value={stepIndex} className="w-full">
                    {step.key === 'personal' && <PersonalInfoForm isPublic={isPublic} />}
                    {step.key === 'ministerial' && <MinisterialInfoForm />}
                    {step.key === 'employment' && <EmploymentInfoForm />}
                    {step.key === 'additional' && <AdditionalInfoForm />}
                  </StepperContent>
                )
              })}
            </StepperPanel>
            <div className="flex justify-between pt-4">
              <div className="flex-1" />
              {currentStep > 1 && (
                <Button type="button" variant="secondary" onClick={goPrev} className="mr-2">
                  {t("members.form_stepper.back")}
                </Button>
              )}
              {currentStep < steps.length && (
                <Button type="button" onClick={goNext}>
                  {t("members.form_stepper.next")}
                </Button>
              )}
              {currentStep === steps.length && (
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting ? t("members.form_stepper.saving") : (submitButtonText || t("members.form_stepper.save_member"))}
                </Button>
              )}
            </div>
          </Stepper>
        </form>
      </Form>
    </FormProvider>
  )
}
