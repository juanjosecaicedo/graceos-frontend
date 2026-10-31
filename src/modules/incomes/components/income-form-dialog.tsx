"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useId, useState } from "react";
import { Plus, Check, ChevronsUpDown } from "lucide-react";
import { Controller, UseFormReturn, useWatch } from "react-hook-form";
import { IncomeFormData } from "@/modules/incomes/validations";
import { IncomeResource } from "@/modules/incomes/types/incomes";
import DateField from "@/components/form/date-field";
import ChruchComboboxField from "@/components/church-field";
import PriceField from "@/components/form/price-field";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "cn";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import Link from "next/link";
import MemberComboboxField from "@/components/member-field";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useTranslation } from "@/context/i18n-context";

interface IncomeFormDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  form: UseFormReturn<IncomeFormData>;
  onSubmit: (data: IncomeFormData) => Promise<void>;
  selectedIncome: IncomeResource | null;
  onReset: () => void;
  incomeCategories: { id: number; name: string }[];
}

export function IncomeFormDialog({
  isOpen,
  onOpenChange,
  form,
  onSubmit,
  selectedIncome,
  onReset,
  incomeCategories,
}: IncomeFormDialogProps) {
  const { t } = useTranslation();
  const comboboxId = useId();
  const [categoryOpen, setCategoryOpen] = useState(false);
  const watchedChurchId = useWatch({
    control: form.control,
    name: "churchId",
  });

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button onClick={onReset}>
          <Plus className="mr-2 h-4 w-4" aria-hidden="true" />
          {t("incomes.form.new_income")}
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {selectedIncome
              ? t("incomes.form.edit_title")
              : t("incomes.form.create_title")}
          </DialogTitle>
          <DialogDescription>
            {selectedIncome
              ? t("incomes.form.edit_description")
              : t("incomes.form.create_description")}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={form.handleSubmit(onSubmit)}>
          <div className="space-y-4">
            <Controller
              control={form.control}
              name="churchId"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name}>
                    {t("incomes.form.church")}
                  </FieldLabel>
                  <ChruchComboboxField
                    type="openField"
                    id={field.name}
                    aria-invalid={fieldState.invalid}
                    value={field.value ? Number(field.value) : undefined}
                    onChange={(val) =>
                      field.onChange(val ? Number(val) : undefined)
                    }
                    placeholder={t("incomes.form.church_placeholder")}
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />

            <Controller
              control={form.control}
              name="name"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name}>
                    {t("incomes.form.name")}
                  </FieldLabel>
                  <Input
                    id={field.name}
                    aria-invalid={fieldState.invalid}
                    placeholder={t("incomes.form.name_placeholder")}
                    {...field}
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
          </div>

          <div className="mt-3 grid grid-cols-1 gap-4 md:grid-cols-2">
            <Controller
              control={form.control}
              name="categoryId"
              render={({ field, fieldState }) => (
                <Field
                  data-invalid={fieldState.invalid}
                  className="flex flex-col"
                >
                  <FieldLabel htmlFor={field.name}>
                    {t("incomes.form.category")}
                  </FieldLabel>
                  <Popover open={categoryOpen} onOpenChange={setCategoryOpen}>
                    <PopoverTrigger asChild>
                      <Button
                        id={field.name}
                        variant="outline"
                        role="combobox"
                        aria-expanded={categoryOpen}
                        aria-controls={comboboxId}
                        aria-invalid={fieldState.invalid}
                        className={cn(
                          "w-full justify-between",
                          !field.value && "text-muted-foreground",
                        )}
                      >
                        {field.value
                          ? incomeCategories.find(
                              (category) => category.id === field.value,
                            )?.name
                          : t("incomes.form.category_placeholder")}
                        <ChevronsUpDown
                          className="opacity-50"
                          aria-hidden="true"
                        />
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent id={comboboxId} className="w-[220px] p-0">
                      <Command>
                        <CommandInput
                          placeholder={t(
                            "incomes.form.category_search_placeholder",
                          )}
                          className="h-9"
                        />
                        <CommandList>
                          <CommandEmpty className="py-4 text-center text-sm">
                            <p className="text-muted-foreground">
                              {t("incomes.form.category_empty")}
                            </p>
                            <Link
                              href="/finances/income-categories"
                              className="mt-1 inline-block text-primary underline underline-offset-4"
                            >
                              {t("incomes.form.create_categories")}
                            </Link>
                          </CommandEmpty>
                          <CommandGroup>
                            {incomeCategories.map((category) => (
                              <CommandItem
                                value={category.name}
                                key={category.id}
                                onSelect={() => {
                                  field.onChange(category.id);
                                  setCategoryOpen(false);
                                }}
                              >
                                {category.name}
                                <Check
                                  aria-hidden="true"
                                  className={cn(
                                    "ml-auto",
                                    category.id === field.value
                                      ? "opacity-100"
                                      : "opacity-0",
                                  )}
                                />
                              </CommandItem>
                            ))}
                          </CommandGroup>
                        </CommandList>
                      </Command>
                    </PopoverContent>
                  </Popover>
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />

            <DateField
              form={form}
              name="date"
              label={t("incomes.form.date")}
              placeholder={t("incomes.form.date_placeholder")}
            />
          </div>

          <div className="mt-3 rounded-md border border-border p-3">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <Controller
                control={form.control}
                name="donor"
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor={field.name}>
                      {t("incomes.form.donor")}
                    </FieldLabel>
                    <Input
                      id={field.name}
                      aria-invalid={fieldState.invalid}
                      placeholder={t("incomes.form.donor_placeholder")}
                      {...field}
                    />
                    {fieldState.invalid && (
                      <FieldError
                        aria-live="polite"
                        errors={[fieldState.error]}
                      />
                    )}
                  </Field>
                )}
              />

              <div>
                <Controller
                  control={form.control}
                  name="memberId"
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel htmlFor={field.name}>
                        {t("incomes.form.member")}
                      </FieldLabel>
                      <MemberComboboxField
                        field={field}
                        type="formField"
                        placeholder={t("incomes.form.member_placeholder")}
                        filterChurchId={watchedChurchId}
                      />
                      {fieldState.invalid && (
                        <FieldError
                          aria-live="polite"
                          errors={[fieldState.error]}
                        />
                      )}
                    </Field>
                  )}
                />
              </div>
            </div>
            <div
              role="note"
              className="mt-3 rounded-md border border-amber-500/20 bg-amber-500/10 p-2 text-sm text-amber-900 dark:text-amber-300"
            >
              {t("incomes.form.donor_or_member_hint")}
            </div>
          </div>

          <div className="mt-2">
            <PriceField
              form={form}
              name="amount"
              label={t("incomes.form.amount")}
              placeholder="0.00"
            />
          </div>

          <DialogFooter className="mt-5">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              {t("incomes.form.cancel")}
            </Button>
            <Button type="submit" className="ml-2">
              {form.formState.isSubmitting
                ? t("incomes.form.saving")
                : selectedIncome
                  ? t("incomes.form.submit_update")
                  : t("incomes.form.submit_create")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
