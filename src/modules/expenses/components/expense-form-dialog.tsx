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
import { Controller, UseFormReturn } from "react-hook-form";
import { ExpenseFormData } from "@/modules/expenses/validations";
import { ExpenseResource } from "@/modules/expenses/types/expenses";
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
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useTranslation } from "@/context/i18n-context";

interface ExpenseFormDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  form: UseFormReturn<ExpenseFormData>;
  onSubmit: (data: ExpenseFormData) => Promise<void>;
  selectedExpense: ExpenseResource | null;
  onReset: () => void;
  expenseCategories: { id: number; name: string }[];
}

export function ExpenseFormDialog({
  isOpen,
  onOpenChange,
  form,
  onSubmit,
  selectedExpense,
  onReset,
  expenseCategories,
}: ExpenseFormDialogProps) {
  const { t } = useTranslation();
  const comboboxId = useId();
  const [categoryOpen, setCategoryOpen] = useState(false);

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button onClick={onReset}>
          <Plus className="mr-2 h-4 w-4" />
          {t("expenses.form.new_expense")}
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {selectedExpense
              ? t("expenses.form.edit_title")
              : t("expenses.form.create_title")}
          </DialogTitle>
          <DialogDescription>
            {selectedExpense
              ? t("expenses.form.edit_description")
              : t("expenses.form.create_description")}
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
                    {t("expenses.form.church")}
                  </FieldLabel>
                  <ChruchComboboxField
                    type="openField"
                    id={field.name}
                    aria-invalid={fieldState.invalid}
                    value={field.value ? Number(field.value) : undefined}
                    onChange={(val) =>
                      field.onChange(val ? Number(val) : undefined)
                    }
                    placeholder={t("expenses.form.church_placeholder")}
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
                    {t("expenses.form.name")}
                  </FieldLabel>
                  <Input
                    id={field.name}
                    aria-invalid={fieldState.invalid}
                    placeholder={t("expenses.form.name_placeholder")}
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
                    {t("expenses.form.category")}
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
                          ? expenseCategories.find(
                              (category) => category.id === field.value,
                            )?.name
                          : t("expenses.form.category_placeholder")}
                        <ChevronsUpDown className="opacity-50" />
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent id={comboboxId} className="w-[220px] p-0">
                      <Command>
                        <CommandInput
                          placeholder={t("expenses.form.category_search_placeholder")}
                          className="h-9"
                        />
                        <CommandList>
                          <CommandEmpty>
                            {t("expenses.form.category_empty")}
                          </CommandEmpty>
                          <CommandGroup>
                            {expenseCategories.map((category) => (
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
                  {expenseCategories.length === 0 && (
                    <Link
                      className="text-sm underline"
                      href="/finances/expense-categories"
                    >
                      {t("expenses.form.create_categories")}
                    </Link>
                  )}
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />

            <DateField
              form={form}
              name="date"
              label={t("expenses.form.date")}
              placeholder={t("expenses.form.date_placeholder")}
            />
          </div>

          <div className="mt-2">
            <PriceField
              form={form}
              name="amount"
              label={t("expenses.form.amount")}
              placeholder="0.00"
            />
          </div>

          <DialogFooter className="mt-5">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              {t("expenses.form.cancel")}
            </Button>
            <Button type="submit" className="ml-2">
              {form.formState.isSubmitting
                ? t("expenses.form.saving")
                : selectedExpense
                  ? t("expenses.form.submit_update")
                  : t("expenses.form.submit_create")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
