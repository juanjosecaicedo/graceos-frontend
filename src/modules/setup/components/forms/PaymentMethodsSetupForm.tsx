"use client";

import { useFormContext } from "react-hook-form";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import type { SetupFormValues } from "../../validations/setupFormValidation";

const DEFAULT_METHODS = [
  { id: "Efectivo", label: "Efectivo" },
  { id: "Transferencia Bancaria", label: "Transferencia Bancaria" },
  { id: "Tarjeta de Crédito/Débito", label: "Tarjeta de Crédito/Débito" },
  { id: "Nequi/Daviplata", label: "Nequi/Daviplata" },
  { id: "PayPal", label: "PayPal" },
];

export default function PaymentMethodsSetupForm() {
  const form = useFormContext<SetupFormValues>();
  const selectedMethods = form.watch("paymentMethods") || [];
  const errors = form.formState.errors.paymentMethods;

  const toggleMethod = (methodId: string) => {
    const current = [...selectedMethods];
    const index = current.indexOf(methodId);
    if (index > -1) {
      current.splice(index, 1);
    } else {
      current.push(methodId);
    }
    form.setValue("paymentMethods", current, { shouldValidate: true });
  };

  return (
    <div className="space-y-4">
      <div className="space-y-1">
        <h3 className="text-lg font-medium">Métodos de Pago</h3>
        <p className="text-sm text-muted-foreground">
          {" "}
          Seleccione los métodos de pago que estarán disponibles inicialmente en
          el sistema.{" "}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {DEFAULT_METHODS.map((method) => (
          <div
            key={method.id}
            className={`flex items-center space-x-3 rounded-lg border p-4 transition-colors cursor-pointer hover:bg-accent ${
              selectedMethods.includes(method.id)
                ? "border-primary bg-primary/5"
                : "border-border"
            }`}
            onClick={() => toggleMethod(method.id)}
          >
            <Checkbox
              id={method.id}
              checked={selectedMethods.includes(method.id)}
              onCheckedChange={() => toggleMethod(method.id)}
            />
            <Label
              htmlFor={method.id}
              className="grow cursor-pointer font-medium"
            >
              {method.label}
            </Label>
          </div>
        ))}
      </div>

      {errors && (
        <p className="text-sm font-medium text-destructive">{errors.message}</p>
      )}
    </div>
  );
}
