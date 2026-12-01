"use client"

import { useEffect, useState } from "react"
import { useRouter, useParams } from "next/navigation"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Button } from "@/components/ui/button"
import { useInvoiceRulesMutations } from "../hooks/useInvoiceRulesHooks"
import { InvoiceRulesApi } from "../api-client/invoiceRules"
import { ArrowLeft, Loader2 } from "lucide-react"
import Link from "next/link"
import { useTranslation } from "@/context/i18n-context"
import { RuleFormData, ruleFormSchema } from "./rule-form-types"
import { RuleFormGeneralFields } from "./rule-form-general-fields"
import { RuleFormConditions } from "./rule-form-conditions"
import { RuleFormActions } from "./rule-form-actions"
import { useRuleFormHandlers } from "./useRuleFormHandlers"

export default function EditRuleForm() {
  const { t } = useTranslation()
  const router = useRouter()
  const params = useParams()
  const ruleId = parseInt(params.id as string)
  const { updateRule } = useInvoiceRulesMutations()
  const [loading, setLoading] = useState(true)

  const {
    conditions,
    setConditions,
    actions,
    setActions,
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

  useEffect(() => {
    InvoiceRulesApi.getOne(ruleId)
      .then((res) => {
        const item = res.data?.attributes ? { id: Number(res.data.id), ...res.data.attributes, active: res.data.attributes.is_active } : res.data || res
        form.reset({ name: item.name, church_id: item.church_id ?? item.churchId, description: item.description || "", priority: item.priority || 0, active: item.active ?? item.is_active ?? true, conditions: item.conditions || [], actions: item.actions || [] })
        if (item.conditions?.length) setConditions(item.conditions)
        if (item.actions?.length) setActions(item.actions)
      })
      .finally(() => setLoading(false))
  }, [ruleId, form, setConditions, setActions])

  useEffect(() => { form.setValue("conditions", conditions) }, [conditions, form])
  useEffect(() => { form.setValue("actions", actions) }, [actions, form])

  const onSubmit = async (data: RuleFormData) => {
    await updateRule.mutateAsync({ id: ruleId, data })
    router.push("/finances/invoices/rules")
  }

  if (loading) {
    return <div className="flex justify-center items-center min-h-[400px]"><Loader2 className="h-8 w-8 animate-spin" /></div>
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/finances/invoices/rules"><ArrowLeft className="h-4 w-4" /></Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold">{t("invoices.rule_form.edit_rule_title")}</h1>
          <p className="text-muted-foreground">{t("invoices.rule_form.edit_rule_desc")}</p>
        </div>
      </div>

      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <RuleFormGeneralFields form={form} t={t} />
        <RuleFormConditions conditions={conditions} onAdd={addCondition} onRemove={removeCondition} onUpdate={updateCondition} t={t} />
        <RuleFormActions actions={actions} onAdd={addAction} onRemove={removeAction} onUpdate={updateAction} t={t} />

        <div className="flex justify-end gap-4">
          <Button type="button" variant="outline" onClick={() => router.push("/finances/invoices/rules")}>{t("invoices.rule_form.cancel")}</Button>
          <Button type="submit" disabled={updateRule.isPending}>{updateRule.isPending ? t("invoices.rule_form.saving") : t("invoices.rule_form.save")}</Button>
        </div>
      </form>
    </div>
  )
}
