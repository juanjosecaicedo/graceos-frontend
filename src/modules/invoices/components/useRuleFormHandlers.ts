import { useState } from "react"
import type { RuleConditionItem, RuleActionItem } from "./rule-form-types"

export function useRuleFormHandlers(
  initialConditions: RuleConditionItem[] = [{ field: "", operator: "equals", value: "" }],
  initialActions: RuleActionItem[] = [{ type: "setField", field: "", value: "" }]
) {
  const [conditions, setConditions] = useState<RuleConditionItem[]>(initialConditions)
  const [actions, setActions] = useState<RuleActionItem[]>(initialActions)

  const addCondition = () =>
    setConditions((prev) => [...prev, { field: "", operator: "equals", value: "" }])

  const removeCondition = (idx: number) =>
    setConditions((prev) => prev.filter((_, i) => i !== idx))

  const updateCondition = (idx: number, key: string, val: string) => {
    setConditions((prev) => {
      const next = [...prev]
      next[idx] = { ...next[idx], [key]: val }
      return next
    })
  }

  const addAction = () =>
    setActions((prev) => [...prev, { type: "setField", field: "", value: "" }])

  const removeAction = (idx: number) =>
    setActions((prev) => prev.filter((_, i) => i !== idx))

  const updateAction = (idx: number, key: string, val: string) => {
    setActions((prev) => {
      const next = [...prev]
      next[idx] = { ...next[idx], [key]: val }
      return next
    })
  }

  return {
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
  }
}

