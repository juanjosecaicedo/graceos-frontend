"use client"

import { useState } from "react"
import { UseFormReturn, useWatch } from "react-hook-form"
import { Plus, X } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { useTranslation } from "@/context/i18n-context"
import type { ContractFormValues } from "../../validations"

interface Props {
  form: UseFormReturn<ContractFormValues>
}

export function ContractBenefitsField({ form }: Props) {
  const { t } = useTranslation()
  const [newBenefit, setNewBenefit] = useState("")
  const benefits = useWatch({ control: form.control, name: "benefits" }) || []

  const handleAdd = () => {
    if (!newBenefit.trim()) return
    const current = form.getValues("benefits") || []
    form.setValue("benefits", [...current, newBenefit.trim()])
    setNewBenefit("")
  }

  const handleRemove = (index: number) => {
    const current = form.getValues("benefits") || []
    form.setValue("benefits", current.filter((_, i) => i !== index))
  }

  return (
    <div className="space-y-2">
      <FieldLabel>{t("contracts.form.benefits")}</FieldLabel>
      <div className="flex gap-2">
        <Input
          value={newBenefit}
          onChange={(e) => setNewBenefit(e.target.value)}
          placeholder={t("contracts.form.benefits_placeholder")}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault()
              handleAdd()
            }
          }}
        />
        <Button type="button" variant="outline" size="sm" onClick={handleAdd}>
          <Plus className="h-4 w-4 mr-1" />
          {t("contracts.form.add_benefit")}
        </Button>
      </div>
      {benefits.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mt-2">
          {benefits.map((b, i) => (
            <Badge key={i} variant="secondary" className="gap-1 px-2.5 py-1">
              {b}
              <button
                type="button"
                onClick={() => handleRemove(i)}
                className="hover:text-destructive transition-colors ml-1"
              >
                <X className="h-3 w-3" />
              </button>
            </Badge>
          ))}
        </div>
      )}
    </div>
  )
}

