"use client"

import { useForm, useWatch } from "react-hook-form"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Loader2 } from "lucide-react"
import { useContractsMutations } from "@/modules/pastors/hooks/usePastorsMutations"
import {
  ContractResource,
  ContractCreateData,
  ContractUpdateData,
  CONTRACT_TYPE_LABELS,
  CONTRACT_STATUS_LABELS,
  SALARY_TYPE_LABELS,
  ContractType,
  ContractStatus,
  SalaryType,
} from "@/modules/pastors/types"
import { useTranslation } from "@/context/i18n-context"
import ChurchComboboxField from "@/components/Church"
import { CurrencySelectField } from "@/components/forms/CurrencySelectField"
import PriceField from "@/components/forms/PriceField"

interface Props {
  pastorId: string | number
  contract?: ContractResource
  mode: "create" | "edit"
  onSuccess?: () => void
  onCancel?: () => void
}

type ContractFormValues = Omit<ContractCreateData, "pastor_id">

export function ContractForm({ pastorId, contract, mode, onSuccess, onCancel }: Props) {
  const { t } = useTranslation()
  const { create, update } = useContractsMutations(pastorId)

  const form = useForm<ContractFormValues>({
    defaultValues: mode === "edit" && contract
      ? {
        church_id: contract.attributes.church_id ?? 0,
        contract_type: contract.attributes.contract_type,
        status: contract.attributes.status,
        start_date: contract.attributes.start_date,
        end_date: contract.attributes.end_date ?? "",
        salary: contract.attributes.salary ?? "",
        salary_currency: contract.attributes.salary_currency ?? "COP",
        salary_type: contract.attributes.salary_type ?? "monthly",
        benefits: contract.attributes.benefits ?? [],
        notes: contract.attributes.notes ?? "",
      }
      : {
        church_id: 0,
        contract_type: "permanent",
        status: "active",
        start_date: "",
        end_date: null,
        salary: "",
        salary_currency: "COP",
        salary_type: "monthly",
        benefits: [],
        notes: "",
      },
  })

  const watchedSalaryCurrency = useWatch({ control: form.control, name: "salary_currency" })

  const isSubmitting = create.isPending || update.isPending

  const onSubmit = async (values: ContractFormValues) => {
    try {
      if (mode === "create") {
        await create.mutateAsync(values)
      } else if (contract) {
        await update.mutateAsync({ id: contract.id, ...values } as ContractUpdateData)
      }
      onSuccess?.()
    } catch (err) {
      const details = (err as { details?: { errors?: Record<string, unknown> } })?.details?.errors ?? {}
      for (const [key, msgs] of Object.entries(details)) {
        form.setError(key as keyof ContractFormValues, {
          message: Array.isArray(msgs) ? (msgs as string[])[0] : String(msgs),
        })
      }
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="church_id"
            render={({ field }) => (
              <FormItem>
                <FormLabel>
                  {t("pastors.contracts.form.church")} <span className="text-destructive">*</span>
                </FormLabel>
                <FormControl>
                  <ChurchComboboxField
                    type="openField"
                    value={field.value || null}
                    placeholder={t("pastors.contracts.form.select_church")}
                    emptyMessage={t("pastors.columns.church")}
                    className="w-full"
                    onChange={(v) => field.onChange(v ?? 0)}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="contract_type"
            render={({ field }) => (
              <FormItem>
                <FormLabel>
                  {t("pastors.contracts.form.contract_type")} <span className="text-destructive">*</span>
                </FormLabel>
                <Select value={field.value} onValueChange={(v) => field.onChange(v as ContractType)}>
                  <FormControl>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {Object.entries(CONTRACT_TYPE_LABELS).map(([value, label]) => (
                      <SelectItem key={value} value={value}>{label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="status"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t("pastors.contracts.form.status")}</FormLabel>
                <Select value={field.value ?? "active"} onValueChange={(v) => field.onChange(v as ContractStatus)}>
                  <FormControl>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {Object.entries(CONTRACT_STATUS_LABELS).map(([value, label]) => (
                      <SelectItem key={value} value={value}>{label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="start_date"
            render={({ field }) => (
              <FormItem>
                <FormLabel>
                  {t("pastors.contracts.form.start_date")} <span className="text-destructive">*</span>
                </FormLabel>
                <FormControl>
                  <Input type="date" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="end_date"
            render={({ field }) => (
              <FormItem>
                <FormLabel>
                  {t("pastors.contracts.form.end_date")}{" "}
                  <span className="text-xs text-muted-foreground">{t("pastors.contracts.form.end_date_hint")}</span>
                </FormLabel>
                <FormControl>
                  <Input
                    type="date"
                    value={field.value ?? ""}
                    onChange={(e) => field.onChange(e.target.value || null)}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <CurrencySelectField
            control={form.control}
            name="salary_currency"
            label={t("pastors.contracts.form.currency")}
          />

          <PriceField
            form={form}
            name="salary"
            label={t("pastors.contracts.form.salary")}
            placeholder="3.000.000"
            currency={watchedSalaryCurrency ?? "COP"}
          />


          <FormField
            control={form.control}
            name="salary_type"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t("pastors.contracts.form.frequency")}</FormLabel>
                <Select value={field.value ?? "monthly"} onValueChange={(v) => field.onChange(v as SalaryType)}>
                  <FormControl>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {Object.entries(SALARY_TYPE_LABELS).map(([value, label]) => (
                      <SelectItem key={value} value={value}>{label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="notes"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t("pastors.contracts.form.notes")}</FormLabel>
              <FormControl>
                <Textarea
                  {...field}
                  value={field.value ?? ""}
                  rows={2}
                  placeholder={t("pastors.contracts.form.notes_placeholder")}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="flex gap-3 justify-end pt-2">
          <Button type="button" variant="outline" onClick={onCancel} disabled={isSubmitting}>
            {t("pastors.contracts.form.cancel")}
          </Button>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {mode === "create" ? t("pastors.contracts.form.create") : t("pastors.contracts.form.save")}
          </Button>
        </div>
      </form>
    </Form>
  )
}
