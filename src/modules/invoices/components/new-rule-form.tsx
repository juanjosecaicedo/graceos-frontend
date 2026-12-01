"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Button } from "@/components/ui/button"
import { useInvoiceRulesMutations } from "../hooks/useInvoiceRulesHooks"
import { ArrowLeft } from "lucide-react"
import Link from "next/link"
import { useTranslation } from "@/context/i18n-context"
import { RuleFormData, ruleFormSchema } from "./rule-form-types"
import { RuleFormGeneralFields } from "./rule-form-general-fields"
import { RuleFormConditions } from "./rule-form-conditions"
import { RuleFormActions } from "./rule-form-actions"
import { useRuleFormHandlers } from "./useRuleFormHandlers"

export default function NewRuleForm() {
  const { t } = useTranslation()
  const router = useRouter()
  const { createRule } = useInvoiceRulesMutations()

  const {
    conditions,
    actions,
    addCondition,
    removeCondition,
    updateCondition,
    addAction,
    removeAction,
    updateAction,
  } = useRuleFormHandlers()

  const form = useForm<RuleFormData>({
    resolver: zodResolver(ruleFormSchema),
    defaultValues: { name: "", description: "", priority: 0, active: true, conditions: [], actions: [] },
  })

  useEffect(() => { form.setValue("conditions", conditions) }, [conditions, form])
  useEffect(() => { form.setValue("actions", actions) }, [actions, form])

  const onSubmit = async (data: RuleFormData) => {
    await createRule.mutateAsync(data)
    router.push("/finances/invoices/rules")
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/finances/invoices/rules"><ArrowLeft className="h-4 w-4" /></Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold">{t("invoices.rule_form.create_rule_title")}</h1>
          <p className="text-muted-foreground">{t("invoices.rule_form.create_rule_desc")}</p>
        </div>
      </div>

      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <RuleFormGeneralFields form={form} t={t} />
        <RuleFormConditions conditions={conditions} onAdd={addCondition} onRemove={removeCondition} onUpdate={updateCondition} t={t} />
        <RuleFormActions actions={actions} onAdd={addAction} onRemove={removeAction} onUpdate={updateAction} t={t} />

        <div className="flex justify-end gap-4">
          <Button type="button" variant="outline" onClick={() => router.push("/finances/invoices/rules")}>{t("invoices.rule_form.cancel")}</Button>
          <Button type="submit" disabled={createRule.isPending}>{createRule.isPending ? t("invoices.rule_form.saving") : t("invoices.rule_form.save")}</Button>
        </div>
      </form>
    </div>
  )
}
