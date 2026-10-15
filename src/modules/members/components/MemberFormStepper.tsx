"use client";

import { useState } from "react";
import {
  FormProvider,
  type Path,
} from "react-hook-form";
import { Button } from "@/components/ui/button";
import {
  Stepper,
  StepperContent,
  StepperIndicator,
  StepperItem,
  StepperNav,
  StepperPanel,
  StepperTitle,
  StepperTrigger,
} from "@/components/ui/stepper";
import PersonalInfoForm from "./forms/PersonalInfoForm";
import MinisterialInfoForm from "./forms/MinisterialInfoForm";
import EmploymentInfoForm from "./forms/EmploymentInfoForm";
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

  const getCurrentStepKey = (): MemberSectionKey =>
    sections[currentStep - 1].key;

  const flattenFieldKeys = (
    obj: Record<string, unknown>,
    prefix: string,
  ): string[] =>
    Object.keys(obj).flatMap((key) => {
      const val = obj[key];
      const fullKey = `${prefix}.${key}`;
      if (val !== null && typeof val === "object" && !Array.isArray(val)) {
        return flattenFieldKeys(val as Record<string, unknown>, fullKey);
      }
      return [fullKey];
    });

  const validateCurrentStep = async () => {
    const key = getCurrentStepKey();
    const fields = flattenFieldKeys(
      form.getValues(key) as Record<string, unknown>,
      key,
    );
    const ok = await form.trigger(fields as Path<MemberFormValues>[]);
    setStepErrors((prev) => ({ ...prev, [currentStep]: !ok }));
    return ok;
  };

  const goNext = async () => {
    const ok = await validateCurrentStep();
    if (!ok) return;
    setCurrentStep((s) => Math.min(s + 1, sections.length));
  };

  const goPrev = () => setCurrentStep((s) => Math.max(1, s - 1));

  const handleSubmit = async (values: MemberFormValues) => {
    await onSubmit(values);
  };

  return (
    <FormProvider {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)}>
        <Stepper
          value={currentStep}
          onValueChange={setCurrentStep}
          className="space-y-6"
        >
          <StepperNav className="gap-3.5 mb-4">
            {sections.map((step, index) => {
              const stepIndex = index + 1;
              const hasError = !!stepErrors[stepIndex];
              return (
                <StepperItem
                  key={index}
                  step={stepIndex}
                  disabled={stepIndex > currentStep}
                  className="relative flex-1 items-start"
                >
                  <StepperTrigger className="flex flex-col items-start justify-center gap-2 grow">
                    <StepperIndicator
                      className={`${hasError ? "bg-destructive data-[state=active]:bg-destructive" : "bg-border data-[state=active]:bg-primary"} rounded-full h-1 w-full`}
                    />
                    <div className="flex flex-col items-start gap-1">
                      <StepperTitle
                        className={`text-start font-semibold ${hasError ? "text-destructive" : "group-data-[state=inactive]/step:text-muted-foreground"}`}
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
            {sections.map((step, index) => {
              const stepIndex = index + 1;
              return (
                <StepperContent
                  key={step.key}
                  value={stepIndex}
                  className="w-full"
                >
                  {step.key === "personal" && (
                    <PersonalInfoForm isPublic={isPublic} />
                  )}
                  {step.key === "ministerial" && <MinisterialInfoForm />}
                  {step.key === "employment" && <EmploymentInfoForm />}
                  {step.key === "additional" && <AdditionalInfoForm />}
                </StepperContent>
              );
            })}
          </StepperPanel>
          <div className="flex justify-between pt-4">
            <div className="flex-1" />
            {currentStep > 1 && (
              <Button
                type="button"
                variant="secondary"
                onClick={goPrev}
                className="mr-2"
              >
                {t("members.form_stepper.back")}
              </Button>
            )}
            {currentStep < sections.length && (
              <Button type="button" onClick={goNext}>
                {t("members.form_stepper.next")}
              </Button>
            )}
            {currentStep === sections.length && (
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting
                  ? t("members.form_stepper.saving")
                  : submitButtonText || t("members.form_stepper.save_member")}
              </Button>
            )}
          </div>
        </Stepper>
      </form>
    </FormProvider>
  );
}
