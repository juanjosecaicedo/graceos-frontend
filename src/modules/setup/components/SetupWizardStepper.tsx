"use client";

import { useState } from "react";
import {
  useForm,
  FormProvider,
  type Path,
  type Resolver,
} from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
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
import {
  setupFormSchema,
  type SetupFormValues,
} from "../validations/setupFormValidation";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

const steps = [
  { key: "church", title: "Sede" },
  { key: "churchDetails", title: "Configuración" },
  { key: "admin", title: "Administrador" },
  { key: "paymentMethods", title: "Pagos" },
] as const;

export default function SetupWizardStepper() {
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [stepErrors, setStepErrors] = useState<Record<number, boolean>>({});
  const router = useRouter();

  const defaultValues: Partial<SetupFormValues> = {
    church: {
      name: "",
      address: "",
      city: "",
      type: "central",
      state: "",
      email: "",
      phone: "",
      foundationDate: new Date().toISOString().split("T")[0],
    },
    admin: {
      firstName: "",
      lastName: "",
      email: "",
      phone: "",
      password: "",
    },
    churchDetails: {
      app_name: "",
      app_email: "",
      app_address: "",
      app_phone: "",
      app_website: "",
      system_timezone: "America/Bogota",
      system_language: "es",
    },
    paymentMethods: ["Efectivo", "Transferencia Bancaria"],
  };

  const form = useForm<SetupFormValues>({
    resolver: zodResolver(setupFormSchema) as Resolver<SetupFormValues>,
    defaultValues,
    mode: "onChange",
  });

  const validateCurrentStep = async () => {
    const key = steps[currentStep - 1].key;
    const fields = Object.keys(form.getValues(key)).map((n) => `${key}.${n}`);
    // For paymentMethods it's just one field
    const fieldsToValidate =
      key === "paymentMethods" ? ["paymentMethods"] : fields;

    const ok = await form.trigger(fieldsToValidate as Path<SetupFormValues>[]);
    setStepErrors((prev) => ({ ...prev, [currentStep]: !ok }));
    return ok;
  };

  const goNext = async () => {
    const ok = await validateCurrentStep();
    if (!ok) {
      toast.error("Por favor complete los campos requeridos correctamente.");
      return;
    }
    setCurrentStep((s) => Math.min(s + 1, steps.length));
  };

  const goPrev = () => setCurrentStep((s) => Math.max(1, s - 1));

  const onSubmit = async (values: SetupFormValues) => {
    setIsSubmitting(true);
    try {
      const response = await fetch("/api/setup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Error al configurar la aplicación");
      }

      toast.success("Configuración completada con éxito");
      // Redirect to login after a short delay
      setTimeout(() => {
        router.push("/login");
      }, 2000);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Error al configurar la aplicación",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card className="w-full max-w-2xl mx-auto shadow-xl border-t-4 border-t-primary">
      <CardHeader className="text-center">
        <CardTitle className="text-3xl font-bold bg-linear-to-r from-primary to-primary/60 bg-clip-text text-transparent">
          Configuración Inicial
        </CardTitle>
        <CardDescription>
          Bienvenido. Complete estos pasos para poner en marcha su sistema de
          administración eclesiástica.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <FormProvider {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <Stepper
              value={currentStep}
              onValueChange={setCurrentStep}
              className="space-y-8"
            >
              <StepperNav className="gap-4 mb-8">
                {steps.map((step, index) => {
                  const stepIndex = index + 1;
                  const hasError = !!stepErrors[stepIndex];
                  const isActive = currentStep === stepIndex;
                  const isCompleted = currentStep > stepIndex;

                  return (
                    <StepperItem
                      key={index}
                      step={stepIndex}
                      disabled={stepIndex > currentStep}
                      className="relative flex-1 items-start group"
                    >
                      <StepperTrigger className="flex flex-col items-start justify-center gap-2 grow outline-hidden">
                        <StepperIndicator
                          className={`rounded-full h-1.5 w-full transition-all duration-300 ${
                            hasError
                              ? "bg-destructive"
                              : isActive || isCompleted
                                ? "bg-primary"
                                : "bg-muted"
                          }`}
                        />
                        <StepperTitle
                          className={`text-xs font-bold uppercase tracking-wider transition-colors duration-200 ${
                            hasError
                              ? "text-destructive"
                              : isActive
                                ? "text-primary"
                                : "text-muted-foreground"
                          }`}
                        >
                          {step.title}
                        </StepperTitle>
                      </StepperTrigger>
                    </StepperItem>
                  );
                })}
              </StepperNav>

              <div className="min-h-[300px] space-y-0 bg-accent/5 rounded-lg">
                <StepperPanel>
                  <StepperContent value={1}>
                    <ChurchSetupForm />
                  </StepperContent>
                  <StepperContent value={2}>
                    <ChurchDetailsSetupForm />
                  </StepperContent>
                  <StepperContent value={3}>
                    <AdminUserSetupForm />
                  </StepperContent>
                  <StepperContent value={4}>
                    <PaymentMethodsSetupForm />
                  </StepperContent>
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
                  {currentStep < steps.length ? (
                    <Button
                      type="button"
                      onClick={goNext}
                      className="min-w-[120px]"
                    >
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
