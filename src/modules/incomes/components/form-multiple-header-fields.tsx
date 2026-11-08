import { Controller, UseFormReturn } from "react-hook-form"
import { Check, ChevronsUpDown } from "lucide-react"
import { cn } from "cn"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command"
import ChruchComboboxField from "@/components/church-field"
import type { IncomeMultipleFormData } from "@/modules/incomes/validations"
import type { TFunction } from "@/context/i18n-context"

interface HeaderFieldsProps {
  form: UseFormReturn<IncomeMultipleFormData>
  incomeCategories: { id: number; name: string }[]
  categoriesLoading: boolean
  categoryOpen: boolean
  setCategoryOpen: (open: boolean) => void
  comboboxId: string
  t: TFunction
}

export function FormMultipleHeaderFields({
  form, incomeCategories, categoriesLoading, categoryOpen, setCategoryOpen, comboboxId, t,
}: HeaderFieldsProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <Controller
        control={form.control}
        name="name"
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={field.name}>{t("incomes.form_multiple.group_name")}</FieldLabel>
            <Input id={field.name} aria-invalid={fieldState.invalid} placeholder={t("incomes.form_multiple.group_name_placeholder")} {...field} />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />
      <Controller
        control={form.control}
        name="churchId"
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={field.name}>{t("incomes.form.church")}</FieldLabel>
            <ChruchComboboxField
              type="openField"
              id={field.name}
              aria-invalid={fieldState.invalid}
              value={field.value ? Number(field.value) : undefined}
              onChange={(val) => field.onChange(val ? Number(val) : undefined)}
              placeholder={t("incomes.form.church_placeholder")}
            />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />
      <Controller
        control={form.control}
        name="categoryId"
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid} className="flex flex-col justify-between">
            <FieldLabel htmlFor={field.name}>{t("incomes.form.category")}</FieldLabel>
            <Popover open={categoryOpen} onOpenChange={setCategoryOpen}>
              <PopoverTrigger asChild>
                <Button id={field.name} variant="outline" role="combobox" aria-expanded={categoryOpen} aria-controls={comboboxId} aria-invalid={fieldState.invalid} className={cn("w-full justify-between", !field.value && "text-muted-foreground")} disabled={categoriesLoading}>
                  {field.value ? incomeCategories.find((c) => c.id === field.value)?.name : t("incomes.form.category_placeholder")}
                  <ChevronsUpDown className="opacity-50" aria-hidden="true" />
                </Button>
              </PopoverTrigger>
              <PopoverContent id={comboboxId} className="w-[220px] p-0">
                <Command>
                  <CommandInput placeholder={t("incomes.form.category_search_placeholder")} className="h-9" />
                  <CommandList>
                    <CommandEmpty>{t("incomes.form.category_empty")}</CommandEmpty>
                    <CommandGroup>
                      {incomeCategories.map((cat) => (
                        <CommandItem key={cat.id} value={cat.name} onSelect={() => { field.onChange(cat.id); setCategoryOpen(false) }}>
                          {cat.name}
                          <Check aria-hidden="true" className={cn("ml-auto", cat.id === field.value ? "opacity-100" : "opacity-0")} />
                        </CommandItem>
                      ))}
                    </CommandGroup>
                  </CommandList>
                </Command>
              </PopoverContent>
            </Popover>
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />
    </div>
  )
}
