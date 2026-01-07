'use client'

import { useState, useMemo } from "react"
import { useForm, FormProvider } from "react-hook-form"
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
import { memberFormSchema, type MemberFormValues } from "../validations/memberFormValidation"
import { DEFAULT_COLOR } from "@/lib/utils"

const steps = [
  { key: 'personal', title: 'Información Personal' },
  { key: 'ministerial', title: 'Información Ministerial' },
  { key: 'employment', title: 'Información de Empleo' },
  { key: 'additional', title: 'Información Adicional' }
] as const

type StepKey = typeof steps[number]['key']

interface MemberFormStepperProps {
  initialData?: Partial<MemberFormValues>
  onSubmit: (data: MemberFormValues) => Promise<void>
  isSubmitting?: boolean
  submitButtonText?: string
}

export default function MemberFormStepper({
  initialData,
  onSubmit,
  isSubmitting = false,
  submitButtonText = "Guardar Miembro"
}: MemberFormStepperProps) {
  const [currentStep, setCurrentStep] = useState(1)
  const [stepErrors, setStepErrors] = useState<Record<number, boolean>>({})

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
      skills: initialData?.ministerial?.skills || "",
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
      emergencyContact: initialData?.additional?.emergencyContact || "",
      status: initialData?.additional?.status || "activo",
      notes: initialData?.additional?.notes || "",
    },
  }), [initialData])

  const form = useForm<MemberFormValues>({
    resolver: zodResolver(memberFormSchema) as any,
    defaultValues,
    mode: 'onChange'
  })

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
              <StepperContent value={1} className="w-full">
                <PersonalInfoForm />
              </StepperContent>
              <StepperContent value={2} className="w-full">
                <MinisterialInfoForm />
              </StepperContent>
              <StepperContent value={3} className="w-full">
                <EmploymentInfoForm />
              </StepperContent>
              <StepperContent value={4} className="w-full">
                <AdditionalInfoForm />
              </StepperContent>
            </StepperPanel>
            <div className="flex justify-between pt-4">
              <div className="flex-1" />
              {currentStep > 1 && (
                <Button type="button" variant="secondary" onClick={goPrev} className="mr-2">
                  Atrás
                </Button>
              )}
              {currentStep < steps.length && (
                <Button type="button" onClick={goNext}>
                  Continuar
                </Button>
              )}
              {currentStep === steps.length && (
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting ? 'Guardando...' : submitButtonText}
                </Button>
              )}
            </div>
          </Stepper>
        </form>
      </Form>
    </FormProvider>
  )
}
