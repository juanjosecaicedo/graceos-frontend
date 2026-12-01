"use client";

import { FormProvider } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Stepper, StepperContent, StepperPanel } from "@/components/ui/stepper";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import ChurchSetupForm from "./forms/ChurchSetupForm";
import ChurchDetailsSetupForm from "./forms/ChurchDetailsSetupForm";
import AdminUserSetupForm from "./forms/AdminUserSetupForm";
import PaymentMethodsSetupForm from "./forms/PaymentMethodsSetupForm";
import { SETUP_STEPS } from "./wizard/setupDefaults";
import { useSetupWizardState } from "./wizard/useSetupWizardState";
import { WizardStepHeaderNav } from "./wizard/WizardStepHeaderNav";

export default function SetupWizardStepper() {
  const { currentStep, setCurrentStep, isSubmitting, stepErrors, form, goNext, goPrev, onSubmit } =
    useSetupWizardState();

  return (
    <Card className="w-full max-w-2xl mx-auto shadow-xl border-t-4 border-t-primary">
      <CardHeader className="text-center">
        <CardTitle className="text-3xl font-bold bg-linear-to-r from-primary to-primary/60 bg-clip-text text-transparent">
          Configuración Inicial
        </CardTitle>
        <CardDescription>
          Bienvenido. Complete estos pasos para poner en marcha su sistema de administración eclesiástica.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <FormProvider {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <Stepper value={currentStep} onValueChange={setCurrentStep} className="space-y-8">
              <WizardStepHeaderNav currentStep={currentStep} stepErrors={stepErrors} />
              <div className="min-h-[300px] space-y-0 bg-accent/5 rounded-lg">
                <StepperPanel>
                  <StepperContent value={1}><ChurchSetupForm /></StepperContent>
                  <StepperContent value={2}><ChurchDetailsSetupForm /></StepperContent>
                  <StepperContent value={3}><AdminUserSetupForm /></StepperContent>
                  <StepperContent value={4}><PaymentMethodsSetupForm /></StepperContent>
                </StepperPanel>
              </div>
              <div className="flex justify-between items-center pt-6 border-t">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={goPrev}
                  disabled={currentStep === 1 || isSubmitting}
                  className={currentStep === 1 ? "invisible" : ""}
                >
                  Anterior
                </Button>
                <div className="flex gap-3">
                  {currentStep < SETUP_STEPS.length ? (
                    <Button type="button" onClick={goNext} className="min-w-[120px]">
                      Siguiente
                    </Button>
                  ) : (
                    <Button
                      type="submit"
                      disabled={isSubmitting}
                      className="min-w-[140px] bg-primary hover:bg-primary/90 shadow-lg shadow-primary/20"
                    >
                      {isSubmitting ? "Configurando..." : "Finalizar Setup"}
                    </Button>
                  )}
                </div>
              </div>
            </Stepper>
          </form>
        </FormProvider>
      </CardContent>
    </Card>
  );
}
