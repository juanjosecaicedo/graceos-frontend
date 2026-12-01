"use client";

import { useState } from "react";
import { FormProvider, type Path } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Stepper, StepperContent, StepperIndicator, StepperItem, StepperNav, StepperPanel, StepperTitle, StepperTrigger } from "@/components/ui/stepper";
import PersonalInfoForm from "./forms/PersonalInfoForm";
import MinisterialInfoForm from "./forms/MinisterialInfoForm";
import AdditionalInfoForm from "./forms/AdditionalInfoForm";
import { useMemberForm, type MemberSectionKey } from "../hooks/useMemberForm";
import type { MemberFormValues } from "../validations/memberFormValidation";

interface MemberFormStepperProps {
  initialData?: Partial<MemberFormValues>;
  onSubmit: (data: MemberFormValues) => Promise<void>;
  isSubmitting?: boolean;
  submitButtonText?: string;
  isPublic?: boolean;
}

const flattenFieldKeys = (obj: Record<string, unknown>, prefix: string): string[] =>
  Object.keys(obj).flatMap((key) => {
    const val = obj[key];
    const fullKey = `${prefix}.${key}`;
    return val !== null && typeof val === "object" && !Array.isArray(val)
      ? flattenFieldKeys(val as Record<string, unknown>, fullKey)
      : [fullKey];
  });

export default function MemberFormStepper({
  initialData,
  onSubmit,
  isSubmitting = false,
  submitButtonText,
  isPublic = false,
}: MemberFormStepperProps) {
  const { form, t, sections } = useMemberForm({ initialData, isPublic });
  const [currentStep, setCurrentStep] = useState(1);
  const [stepErrors, setStepErrors] = useState<Record<number, boolean>>({});

  const goNext = async () => {
    const key: MemberSectionKey = sections[currentStep - 1].key;
    const fields = flattenFieldKeys(form.getValues(key) as Record<string, unknown>, key);
    const ok = await form.trigger(fields as Path<MemberFormValues>[]);
    setStepErrors((prev) => ({ ...prev, [currentStep]: !ok }));
    if (ok) setCurrentStep((s) => Math.min(s + 1, sections.length));
  };

  return (
    <FormProvider {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)}>
        <Stepper value={currentStep} onValueChange={setCurrentStep} className="space-y-6">
          <StepperNav className="gap-3.5 mb-4">
            {sections.map((step, index) => {
              const stepIndex = index + 1;
              const hasError = !!stepErrors[stepIndex];
              return (
                <StepperItem key={step.key} step={stepIndex} disabled={stepIndex > currentStep} className="relative flex-1 items-start">
                  <StepperTrigger className="flex flex-col items-start justify-center gap-2 grow">
                    <StepperIndicator className={`${hasError ? "bg-destructive data-[state=active]:bg-destructive" : "bg-border data-[state=active]:bg-primary"} rounded-full h-1 w-full`} />
                    <StepperTitle className={`text-start font-semibold ${hasError ? "text-destructive" : "group-data-[state=inactive]/step:text-muted-foreground"}`}>
                      {step.title}
                    </StepperTitle>
                  </StepperTrigger>
                </StepperItem>
              );
            })}
          </StepperNav>
          <StepperPanel className="text-sm">
            {sections.map((step, index) => (
              <StepperContent key={step.key} value={index + 1} className="w-full">
                {step.key === "personal" && <PersonalInfoForm isPublic={isPublic} />}
                {step.key === "ministerial" && <MinisterialInfoForm isPublic={isPublic} />}
                {step.key === "additional" && <AdditionalInfoForm isPublic={isPublic} />}
              </StepperContent>
            ))}
          </StepperPanel>
          <div className="flex justify-end gap-2 pt-4">
            {currentStep > 1 && (
              <Button type="button" variant="secondary" onClick={() => setCurrentStep((s) => Math.max(1, s - 1))}>
                {t("members.form_stepper.back")}
              </Button>
            )}
            {currentStep < sections.length ? (
              <Button type="button" onClick={goNext}>{t("members.form_stepper.next")}</Button>
            ) : (
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? t("members.form_stepper.saving") : submitButtonText || t("members.form_stepper.save_member")}
              </Button>
            )}
          </div>
        </Stepper>
      </form>
    </FormProvider>
  );
}
