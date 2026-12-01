import { UseFormReturn } from "react-hook-form";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Stepper, StepperContent, StepperIndicator, StepperItem, StepperNav, StepperPanel, StepperTitle, StepperTrigger } from "@/components/ui/stepper";
import { Button } from "@/components/ui/button";
import { CommercialUserFormData, commercialUserStep1Schema } from "../validations/commercial-users";
import { CommercialUserResource } from "../types/commercial-users";
import { CommercialUserStepGeneral } from "./commercial-user-step-general";
import { CommercialUserStepContact } from "./commercial-user-step-contact";
import { TFunction } from "@/context/i18n-context";

interface DialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selected: CommercialUserResource | null;
  form: UseFormReturn<CommercialUserFormData>;
  currentStep: number;
  setCurrentStep: (step: number) => void;
  onSubmit: (values: CommercialUserFormData) => void;
  isMutating: boolean;
  t: TFunction;
}

export function CommercialUserDialog({
  open,
  onOpenChange,
  selected,
  form,
  currentStep,
  setCurrentStep,
  onSubmit,
  isMutating,
  t,
}: DialogProps) {
  const handleNextStep = () => {
    const res = commercialUserStep1Schema.safeParse(form.getValues());
    if (!res.success) {
      res.error.issues.forEach((i) =>
        form.setError(i.path[0] as keyof CommercialUserFormData, { type: "manual", message: i.message })
      );
      return;
    }
    setCurrentStep(2);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[640px]">
        <DialogHeader>
          <DialogTitle>{selected ? t("commercial_users.dialog.edit_title") : t("commercial_users.dialog.create_title")}</DialogTitle>
          <DialogDescription>{selected ? t("commercial_users.dialog.edit_desc") : t("commercial_users.dialog.create_desc")}</DialogDescription>
        </DialogHeader>

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <Stepper value={currentStep} onValueChange={setCurrentStep}>
            <StepperNav>
              <StepperItem step={1}>
                <StepperTrigger><StepperIndicator>1</StepperIndicator><StepperTitle>{t("commercial_users.steps.general_data")}</StepperTitle></StepperTrigger>
              </StepperItem>
              <StepperItem step={2}>
                <StepperTrigger><StepperIndicator>2</StepperIndicator><StepperTitle>{t("commercial_users.steps.contact")}</StepperTitle></StepperTrigger>
              </StepperItem>
            </StepperNav>

            <StepperContent value={1}>
              <StepperPanel><CommercialUserStepGeneral control={form.control} t={t} /></StepperPanel>
            </StepperContent>
            <StepperContent value={2}>
              <StepperPanel><CommercialUserStepContact control={form.control} t={t} /></StepperPanel>
            </StepperContent>
          </Stepper>

          <DialogFooter className="gap-2">
            {currentStep > 1 && (
              <Button type="button" variant="outline" onClick={() => setCurrentStep(1)}>{t("common.previous")}</Button>
            )}
            {currentStep === 1 ? (
              <Button type="button" onClick={handleNextStep}>{t("common.next")}</Button>
            ) : (
              <Button type="submit" disabled={isMutating}>{selected ? t("common.save") : t("common.create")}</Button>
            )}
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
