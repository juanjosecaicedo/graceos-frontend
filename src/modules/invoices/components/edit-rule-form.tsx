"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useInvoiceRulesMutations } from "../hooks/useInvoiceRulesHooks";
import { InvoiceRulesApi } from "../api-client/invoiceRules";
import { ArrowLeft, Plus, Trash2, Loader2 } from "lucide-react";
import Link from "next/link";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useTranslation } from "@/context/i18n-context";

const ruleFormSchema = z.object({
  name: z.string().min(1),
  description: z.string().optional(),
  priority: z.number().min(0),
  active: z.boolean(),
  conditions: z
    .array(
      z.object({
        field: z.string(),
        operator: z.string(),
        value: z.any(),
      }),
    )
    .min(1),
  actions: z
    .array(
      z.object({
        type: z.string(),
        field: z.string().optional(),
        value: z.any().optional(),
      }),
    )
    .min(1),
});

type RuleFormData = z.infer<typeof ruleFormSchema>;

export default function EditRuleForm() {
  const { t } = useTranslation();
  const router = useRouter();
  const params = useParams();
  const ruleId = parseInt(params.id as string);
  const { updateRule } = useInvoiceRulesMutations();

  const [loading, setLoading] = useState(true);
  const [conditions, setConditions] = useState([
    { field: "", operator: "equals", value: "" },
  ]);

  const [actions, setActions] = useState([
    { type: "setField", field: "", value: "" },
  ]);

  const form = useForm<RuleFormData>({
    resolver: zodResolver(ruleFormSchema),
    defaultValues: {
      name: "",
      description: "",
      priority: 0,
      active: true,
      conditions: [{ field: "", operator: "equals", value: "" }],
      actions: [{ type: "setField", field: "", value: "" }],
    },
  });

  // Sync local state to form values
  useEffect(() => {
    form.setValue("conditions", conditions);
  }, [conditions, form]);

  useEffect(() => {
    form.setValue("actions", actions);
  }, [actions, form]);

  useEffect(() => {
    const loadRule = async () => {
      try {
        const response = await InvoiceRulesApi.getOne(ruleId);
        const rule = response.data;

        // Parse conditions and actions if they are strings
        let parsedConditions = rule.conditions;
        let parsedActions = rule.actions;

        if (typeof rule.conditions === "string") {
          try {
            parsedConditions = JSON.parse(rule.conditions);
          } catch {
            parsedConditions = [{ field: "", operator: "equals", value: "" }];
          }
        }

        if (typeof rule.actions === "string") {
          try {
            parsedActions = JSON.parse(rule.actions);
          } catch {
            parsedActions = [{ type: "setField", field: "", value: "" }];
          }
        }

        // Ensure they are arrays
        if (!Array.isArray(parsedConditions)) {
          parsedConditions = [{ field: "", operator: "equals", value: "" }];
        }

        if (!Array.isArray(parsedActions)) {
          parsedActions = [{ type: "setField", field: "", value: "" }];
        }

        form.reset({
          name: rule.name,
          description: rule.description || "",
          priority: rule.priority,
          active: rule.active,
          conditions: parsedConditions,
          actions: parsedActions,
        });

        setConditions(parsedConditions);
        setActions(parsedActions);
      } catch (error) {
        console.error("Error loading rule:", error);
      } finally {
        setLoading(false);
      }
    };

    loadRule();
  }, [ruleId, form]);

  const onSubmit = async (data: RuleFormData) => {
    try {
      await updateRule.mutateAsync({
        id: ruleId,
        data: data,
      });
      router.push("/finances/invoices/rules");
    } catch {
      // Error is handled by the mutation
    }
  };

  const addCondition = () => {
    setConditions([
      ...conditions,
      { field: "", operator: "equals", value: "" },
    ]);
  };

  const removeCondition = (index: number) => {
    setConditions(conditions.filter((_, i) => i !== index));
  };

  const updateCondition = (index: number, key: string, value: string) => {
    const newConditions = [...conditions];
    newConditions[index] = { ...newConditions[index], [key]: value };
    setConditions(newConditions);
  };

  const addAction = () => {
    setActions([...actions, { type: "setField", field: "", value: "" }]);
  };

  const removeAction = (index: number) => {
    setActions(actions.filter((_, i) => i !== index));
  };

  const updateAction = (index: number, key: string, value: string) => {
    const newActions = [...actions];
    newActions[index] = { ...newActions[index], [key]: value };
    setActions(newActions);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/finances/invoices/rules">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold">
            {t("invoices.rule_form.edit_title")}
          </h1>
          <p className="text-muted-foreground">
            {t("invoices.rule_form.edit_description")}
          </p>
        </div>
      </div>

      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>{t("invoices.rule_form.general_info")}</CardTitle>
            <CardDescription>
              {t("invoices.rule_form.general_info_desc")}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Controller
              control={form.control}
              name="name"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name}>
                    {t("invoices.rule_form.name")}
                  </FieldLabel>
                  <Input
                    id={field.name}
                    aria-invalid={fieldState.invalid}
                    placeholder={t("invoices.rule_form.name_placeholder")}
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
              name="description"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name}>
                    {t("invoices.rule_form.description")}
                  </FieldLabel>
                  <Textarea
                    id={field.name}
                    aria-invalid={fieldState.invalid}
                    placeholder={t(
                      "invoices.rule_form.description_placeholder",
                    )}
                    rows={3}
                    {...field}
                    value={field.value ?? ""}
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />

            <Controller
              control={form.control}
              name="priority"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name}>
                    {t("invoices.rule_form.priority")}
                  </FieldLabel>
                  <Input
                    id={field.name}
                    aria-invalid={fieldState.invalid}
                    type="number"
                    min="0"
                    value={field.value ?? 0}
                    onChange={(e) =>
                      field.onChange(parseInt(e.target.value) || 0)
                    }
                  />
                  <FieldDescription>
                    {t("invoices.rule_form.priority_hint")}
                  </FieldDescription>
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
          </CardContent>
        </Card>

          <Card>
            <CardHeader>
              <CardTitle>{t("invoices.rule_form.conditions_title")}</CardTitle>
              <CardDescription>
                {t("invoices.rule_form.conditions_desc")}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {conditions.map((condition, index) => (
                <div
                  key={index}
                  className="flex gap-2 items-start p-4 border rounded-lg"
                >
                  <div className="flex-1 grid grid-cols-3 gap-2">
                    <Select
                      value={condition.field}
                      onValueChange={(value) =>
                        updateCondition(index, "field", value)
                      }
                    >
                      <SelectTrigger>
                        <SelectValue
                          placeholder={t("invoices.rule_form.select_field")}
                        />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="invoice.totalAmount">
                          {t("invoices.rule_form.field_total_amount")}
                        </SelectItem>
                        <SelectItem value="invoice.customerName">
                          {t("invoices.rule_form.field_customer_name")}
                        </SelectItem>
                        <SelectItem value="invoice.customerEmail">
                          {t("invoices.rule_form.field_customer_email")}
                        </SelectItem>
                        <SelectItem value="invoice.notes">
                          {t("invoices.rule_form.field_notes")}
                        </SelectItem>
                        <SelectItem value="items.length">
                          {t("invoices.rule_form.field_items_count")}
                        </SelectItem>
                        <SelectItem value="customer.identification">
                          {t("invoices.rule_form.field_identification")}
                        </SelectItem>
                      </SelectContent>
                    </Select>
                    <Select
                      value={condition.operator}
                      onValueChange={(value) =>
                        updateCondition(index, "operator", value)
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="equals">
                          {t("invoices.rule_form.op_equals")}
                        </SelectItem>
                        <SelectItem value="greaterThan">
                          {t("invoices.rule_form.op_greater")}
                        </SelectItem>
                        <SelectItem value="lessThan">
                          {t("invoices.rule_form.op_less")}
                        </SelectItem>
                        <SelectItem value="contains">
                          {t("invoices.rule_form.op_contains")}
                        </SelectItem>
                      </SelectContent>
                    </Select>
                    <Input
                      placeholder={t("invoices.rule_form.value_placeholder")}
                      value={condition.value}
                      onChange={(e) =>
                        updateCondition(index, "value", e.target.value)
                      }
                    />
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => removeCondition(index)}
                    disabled={conditions.length === 1}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
              <Button type="button" variant="outline" onClick={addCondition}>
                <Plus className="mr-2 h-4 w-4" />
                {t("invoices.rule_form.add_condition")}
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>{t("invoices.rule_form.actions_title")}</CardTitle>
              <CardDescription>
                {t("invoices.rule_form.actions_desc")}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {actions.map((action, index) => (
                <div
                  key={index}
                  className="flex flex-col gap-2 p-4 border rounded-lg"
                >
                  <div className="flex gap-2 items-start">
                    <div className="flex-1 grid grid-cols-3 gap-2">
                      <div className="flex flex-col gap-1">
                        <Select
                          value={action.type}
                          onValueChange={(value) =>
                            updateAction(index, "type", value)
                          }
                        >
                          <SelectTrigger>
                            <SelectValue
                              placeholder={t("invoices.rule_form.action_type")}
                            />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="setField">
                              {t("invoices.rule_form.action_set_field")}
                            </SelectItem>
                            <SelectItem value="calculateTax">
                              {t("invoices.rule_form.action_calculate_tax")}
                            </SelectItem>
                            <SelectItem value="applyDiscount">
                              {t("invoices.rule_form.action_apply_discount")}
                            </SelectItem>
                            <SelectItem value="addNote">
                              {t("invoices.rule_form.action_add_note")}
                            </SelectItem>
                          </SelectContent>
                        </Select>
                        <span className="text-xs text-muted-foreground px-1">
                          {action.type === "setField" &&
                            t("invoices.rule_form.action_set_field_desc")}
                          {action.type === "calculateTax" &&
                            t("invoices.rule_form.action_calculate_tax_desc")}
                          {action.type === "applyDiscount" &&
                            t("invoices.rule_form.action_apply_discount_desc")}
                          {action.type === "addNote" &&
                            t("invoices.rule_form.action_add_note_desc")}
                        </span>
                      </div>

                      {action.type === "setField" ? (
                        <Select
                          value={action.field || ""}
                          onValueChange={(value) =>
                            updateAction(index, "field", value)
                          }
                        >
                          <SelectTrigger>
                            <SelectValue
                              placeholder={t(
                                "invoices.rule_form.field_to_modify",
                              )}
                            />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="invoice.notes">
                              {t("invoices.rule_form.field_notes_action")}
                            </SelectItem>
                            <SelectItem value="invoice.paymentMethod">
                              {t("invoices.rule_form.field_payment_method")}
                            </SelectItem>
                            <SelectItem value="invoice.dueDate">
                              {t("invoices.rule_form.field_due_date")}
                            </SelectItem>
                            <SelectItem value="invoice.customerName">
                              {t(
                                "invoices.rule_form.field_customer_name_action",
                              )}
                            </SelectItem>
                          </SelectContent>
                        </Select>
                      ) : (
                        <div className="flex items-center justify-center text-sm text-muted-foreground bg-muted/20 rounded border border-dashed">
                          {t("invoices.rule_form.no_field_required")}
                        </div>
                      )}

                      <Input
                        placeholder={
                          action.type === "addNote"
                            ? t("invoices.rule_form.placeholder_note")
                            : action.type === "calculateTax"
                              ? t("invoices.rule_form.placeholder_tax")
                              : action.type === "applyDiscount"
                                ? t("invoices.rule_form.placeholder_discount")
                                : t("invoices.rule_form.value_placeholder")
                        }
                        value={action.value || ""}
                        onChange={(e) =>
                          updateAction(index, "value", e.target.value)
                        }
                      />
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => removeAction(index)}
                      disabled={actions.length === 1}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
              <Button type="button" variant="outline" onClick={addAction}>
                <Plus className="mr-2 h-4 w-4" />
                {t("invoices.rule_form.add_action")}
              </Button>
            </CardContent>
          </Card>

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" asChild>
              <Link href="/finances/invoices/rules">
                {t("invoices.rule_form.cancel")}
              </Link>
            </Button>
            <Button type="submit" disabled={updateRule.isPending}>
              {updateRule.isPending
                ? t("invoices.rule_form.updating")
                : t("invoices.rule_form.update")}
            </Button>
          </div>
        </form>
    </div>
  );
}
