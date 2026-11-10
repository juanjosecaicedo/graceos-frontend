"use client";

import {
  StepperIndicator,
  StepperItem,
  StepperNav,
  StepperTitle,
  StepperTrigger,
} from "@/components/ui/stepper";
import { SETUP_STEPS } from "./setupDefaults";

interface WizardStepHeaderNavProps {
  currentStep: number;
  stepErrors: Record<number, boolean>;
}

export function WizardStepHeaderNav({
  currentStep,
  stepErrors,
}: WizardStepHeaderNavProps) {
  return (
    <StepperNav className="gap-4 mb-8">
      {SETUP_STEPS.map((step, index) => {
        const stepIndex = index + 1;
        const hasError = !!stepErrors[stepIndex];
        const isActive = currentStep === stepIndex;
        const isCompleted = currentStep > stepIndex;

        return (
          <StepperItem
            key={step.key}
            step={stepIndex}
            disabled={stepIndex > currentStep}
            className="relative flex-1 items-start group"
          >
            <StepperTrigger className="flex flex-col items-start justify-center gap-2 grow outline-hidden">
              <StepperIndicator
                className={`rounded-full h-1.5 w-full transition-all duration-300 ${
                  hasError ? "bg-destructive" : isActive || isCompleted ? "bg-primary" : "bg-muted"
                }`}
              />
              <StepperTitle
                className={`text-xs font-bold uppercase tracking-wider transition-colors duration-200 ${
                  hasError ? "text-destructive" : isActive ? "text-primary" : "text-muted-foreground"
                }`}
              >
                {step.title}
              </StepperTitle>
            </StepperTrigger>
          </StepperItem>
        );
      })}
    </StepperNav>
  );
}
