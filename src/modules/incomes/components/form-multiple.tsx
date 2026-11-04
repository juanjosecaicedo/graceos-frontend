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
import {
  Check,
  ChevronsUpDown,
  CopyPlusIcon,
  Plus,
  Trash2,
} from "lucide-react";
import { Controller, useFieldArray, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  IncomeMultipleFormData,
  getIncomeMultipleSchema,
} from "@/modules/incomes/validations";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { cn } from "cn";
import { useId, useMemo, useState } from "react";
import DateField from "@/components/form/date-field";
import ChruchComboboxField from "@/components/church-field";
import PriceField from "@/components/form/price-field";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useIncomesMutations } from "@/modules/incomes/hooks/useIncomesMutations";
import { useIncomeCategories } from "@/modules/income-categories/hooks/useIncomeCategoriesQueries";
import MemberComboboxField from "@/components/member-field";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { useTranslation } from "@/context/i18n-context";

export default function FormMultiple() {
  const { t } = useTranslation();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [categoryOpen, setCategoryOpen] = useState(false);
  const comboboxId = useId();
  const { createMultiple } = useIncomesMutations();

  const { data: categoriesData, isLoading: categoriesLoading } =
    useIncomeCategories({ perPage: 100 }, { enabled: isDialogOpen });
  const incomeCategories = useMemo(
    () =>
      (categoriesData?.data ?? []).map((c) => ({
        id: Number(c.id),
        name: c.attributes.name,
      })),
    [categoriesData],
  );

  const schema = useMemo(() => getIncomeMultipleSchema(t), [t]);

  const form = useForm<IncomeMultipleFormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: "",
      churchId: undefined,
      categoryId: undefined,
      incomes: [
        { donor: "", memberId: undefined, amount: 0, date: new Date() },
      ],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "incomes",
  });

  const watchedChurchId = useWatch({
    control: form.control,
    name: "churchId",
  });

  const onSubmit = async (data: IncomeMultipleFormData) => {
    try {
      await createMultiple.mutateAsync(data);
      form.reset();
      setIsDialogOpen(false);
    } catch {
      // error toast handled in mutation
    }
  };

  return (
    <div>
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogTrigger asChild>
          <Button variant="outline">
            <CopyPlusIcon className="mr-2 h-4 w-4" aria-hidden="true" />
            {t("incomes.form_multiple.trigger_button")}
          </Button>
        </DialogTrigger>
        <DialogContent className="w-[min(95vw,1200px)] max-w-[1200px] sm:max-w-[1200px] max-h-[82vh] overflow-hidden p-5 sm:p-6">
          <DialogHeader className="space-y-2">
            <DialogTitle className="text-2xl font-semibold tracking-tight">
              {t("incomes.form_multiple.title")}
            </DialogTitle>
            <DialogDescription className="text-sm text-muted-foreground">
              {t("incomes.form_multiple.description")}
            </DialogDescription>
          </DialogHeader>

          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="space-y-5 overflow-y-auto pr-1"
          >
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Controller
                control={form.control}
                name="name"
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor={field.name}>
                      {t("incomes.form_multiple.group_name")}
                    </FieldLabel>
                    <Input
                      id={field.name}
                      aria-invalid={fieldState.invalid}
                      placeholder={t(
                        "incomes.form_multiple.group_name_placeholder",
                      )}
                      {...field}
                    />
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />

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
                name="categoryId"
                render={({ field, fieldState }) => (
                  <Field
                    data-invalid={fieldState.invalid}
                    className="flex flex-col justify-between"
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
                          disabled={categoriesLoading}
                        >
                          {field.value
                            ? incomeCategories.find((c) => c.id === field.value)
                              ?.name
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
                            <CommandEmpty>
                              {t("incomes.form.category_empty")}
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
            </div>

            <div className="rounded-xl border bg-muted/20 p-4 shadow-sm">
              <div className="mb-4 flex items-center justify-between gap-3">
                <h3 className="text-lg font-semibold text-foreground">
                  {t("incomes.form_multiple.section_title")}
                </h3>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    append({
                      donor: "",
                      memberId: undefined,
                      amount: 0,
                      date: new Date(),
                    })
                  }
                  className="shrink-0"
                >
                  <Plus className="mr-2 h-4 w-4" aria-hidden="true" />
                  {t("incomes.form_multiple.add_row")}
                </Button>
              </div>

              <div className="overflow-x-auto">
                <Table className="min-w-[720px]">
                  <TableHeader>
                    <TableRow>
                      <TableHead className="min-w-[260px] text-sm font-medium">
                        {t("incomes.form_multiple.col_donor_member")}
                      </TableHead>
                      <TableHead className="min-w-[160px] text-sm font-medium">
                        {t("incomes.form_multiple.col_amount")}
                      </TableHead>
                      <TableHead className="min-w-[170px] text-sm font-medium">
                        {t("incomes.form_multiple.col_date")}
                      </TableHead>
                      <TableHead className="w-[50px] text-sm font-medium">
                        <span className="sr-only">
                          {t("incomes.table.actions")}
                        </span>
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {fields.map((itemField, index) => (
                      <TableRow key={itemField.id}>
                        <TableCell>
                          <div>
                            <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2">
                              <div className="min-w-0">
                                <Controller
                                  control={form.control}
                                  name={`incomes.${index}.donor`}
                                  render={({ field, fieldState }) => (
                                    <Input
                                      aria-invalid={fieldState.invalid}
                                      aria-label={t(
                                        "incomes.form.donor_placeholder",
                                      )}
                                      placeholder={t(
                                        "incomes.form.donor_placeholder",
                                      )}
                                      className="w-full"
                                      {...field}
                                    />
                                  )}
                                />
                              </div>
                              <span
                                aria-hidden="true"
                                className="shrink-0 text-center text-xs font-medium text-muted-foreground"
                              >
                                {t("incomes.form_multiple.or_separator")}
                              </span>
                              <div className="min-w-0">
                                <Controller
                                  control={form.control}
                                  name={`incomes.${index}.memberId`}
                                  render={({ field }) => (
                                    <MemberComboboxField
                                      field={field}
                                      type="formField"
                                      placeholder={t(
                                        "incomes.form.member_placeholder",
                                      )}
                                      filterChurchId={watchedChurchId}
                                      className="w-full space-y-0"
                                    />
                                  )}
                                />
                              </div>
                            </div>
                            {form.formState.errors.incomes?.[index]?.donor && (
                              <p
                                role="alert"
                                aria-live="polite"
                                className="text-sm text-destructive mt-1"
                              >
                                {
                                  form.formState.errors.incomes[index]?.donor
                                    ?.message
                                }
                              </p>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <PriceField
                            form={form}
                            name={`incomes.${index}.amount`}
                            label={t("incomes.form_multiple.col_amount")}
                            placeholder="0.00"
                            className="[&_[data-slot=field-label]]:sr-only"
                          />
                        </TableCell>
                        <TableCell>
                          <DateField
                            form={form}
                            name={`incomes.${index}.date`}
                            label={t("incomes.form_multiple.col_date")}
                            placeholder={t("incomes.form.date_placeholder")}
                            className="[&_[data-slot=field-label]]:sr-only"
                          />
                        </TableCell>
                        <TableCell>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => remove(index)}
                            disabled={fields.length === 1}
                            aria-label={t("incomes.form_multiple.remove_row", {
                              index: index + 1,
                            })}
                          >
                            <Trash2
                              className="h-4 w-4 text-destructive"
                              aria-hidden="true"
                            />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                {(form.formState.errors.incomes?.root?.message ||
                  form.formState.errors.incomes?.message) && (
                    <p
                      role="alert"
                      aria-live="polite"
                      className="mt-2 text-sm text-destructive"
                    >
                      {form.formState.errors.incomes?.root?.message ||
                        form.formState.errors.incomes?.message}
                    </p>
                  )}
                <div
                  role="note"
                  className="mt-3 rounded-md border border-amber-500/20 bg-amber-500/10 p-2 text-sm text-amber-900 dark:text-amber-300"
                >
                  {t("incomes.form_multiple.donor_or_member_hint")}
                </div>
              </div>
            </div>

            <DialogFooter className="flex items-center">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setIsDialogOpen(false);
                  form.reset();
                }}
              >
                {t("incomes.form.cancel")}
              </Button>
              <Button
                type="submit"
                disabled={
                  createMultiple.isPending || form.formState.isSubmitting
                }
              >
                {createMultiple.isPending || form.formState.isSubmitting
                  ? t("incomes.form.saving")
                  : t("incomes.form_multiple.submit")}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
