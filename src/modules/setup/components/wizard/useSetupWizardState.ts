import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm, type Path, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "@/lib/toast";
import {
  setupFormSchema,
  type SetupFormValues,
} from "../../validations/setupFormValidation";
import { SETUP_DEFAULT_VALUES, SETUP_STEPS } from "./setupDefaults";

export function useSetupWizardState() {
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [stepErrors, setStepErrors] = useState<Record<number, boolean>>({});
  const router = useRouter();

  const form = useForm<SetupFormValues>({
    resolver: zodResolver(setupFormSchema) as Resolver<SetupFormValues>,
    defaultValues: SETUP_DEFAULT_VALUES,
    mode: "onChange",
  });

  const validateCurrentStep = async () => {
    const key = SETUP_STEPS[currentStep - 1].key;
    const fields = Object.keys(form.getValues(key)).map((n) => `${key}.${n}`);
    const fieldsToValidate = key === "paymentMethods" ? ["paymentMethods"] : fields;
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
    setCurrentStep((s) => Math.min(s + 1, SETUP_STEPS.length));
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
      setTimeout(() => router.push("/login"), 2000);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Error al configurar la aplicación",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return { currentStep, setCurrentStep, isSubmitting, stepErrors, form, goNext, goPrev, onSubmit };
}
