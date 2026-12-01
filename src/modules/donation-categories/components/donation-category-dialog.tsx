import { Controller, UseFormReturn } from "react-hook-form"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { ColorSelectField } from "@/components/form/color-select-field"
import type { DonationCategoryFormData } from "../validations"
import type { DonationCategoryResource } from "@/modules/donation-categories/types"
import type { TFunction } from "@/context/i18n-context"

interface DonationCategoryDialogProps {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  selectedCategory: DonationCategoryResource | null
  form: UseFormReturn<DonationCategoryFormData>
  onSubmit: (data: DonationCategoryFormData) => void
  isPending: boolean
  t: TFunction
}

export function DonationCategoryDialog({
  isOpen,
  onOpenChange,
  selectedCategory,
  form,
  onSubmit,
  isPending,
  t,
}: DonationCategoryDialogProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {selectedCategory ? t("donation_categories.edit_title") : t("donation_categories.create_title")}
          </DialogTitle>
          <DialogDescription>
            {selectedCategory ? t("donation_categories.edit_desc") : t("donation_categories.create_desc")}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <div className="space-y-4 mt-2">
            <Controller
              control={form.control}
              name="name"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name}>{t("donation_categories.name_label")}</FieldLabel>
                  <Input id={field.name} placeholder={t("donation_categories.name_placeholder")} aria-invalid={fieldState.invalid} {...field} />
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />
            <ColorSelectField control={form.control} name="color" label={t("donation_categories.color_label")} />
            <Controller
              control={form.control}
              name="description"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name}>{t("donation_categories.description_label")}</FieldLabel>
                  <Textarea id={field.name} placeholder={t("donation_categories.description_placeholder")} aria-invalid={fieldState.invalid} {...field} value={field.value ?? ""} />
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />
          </div>
          <DialogFooter className="mt-4">
            <Button type="button" variant="secondary" onClick={() => onOpenChange(false)}>
              {t("donation_categories.cancel")}
            </Button>
            <Button type="submit" className="ml-2" disabled={isPending}>
              {isPending
                ? t("donation_categories.saving")
                : selectedCategory
                  ? t("donation_categories.submit_update")
                  : t("donation_categories.submit_create")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

