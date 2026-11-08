import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus, Trash2 } from "lucide-react";
import { RuleConditionItem } from "./rule-form-types";
import { TFunction } from "@/context/i18n-context";

interface ConditionsProps {
  conditions: RuleConditionItem[];
  onAdd: () => void;
  onRemove: (index: number) => void;
  onUpdate: (index: number, key: string, value: string) => void;
  t: TFunction;
}

export function RuleFormConditions({ conditions, onAdd, onRemove, onUpdate, t }: ConditionsProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("invoices.rule_form.conditions_title")}</CardTitle>
        <CardDescription>{t("invoices.rule_form.conditions_desc")}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {conditions.map((condition, index) => (
          <div key={index} className="flex gap-2 items-start p-4 border rounded-lg">
            <div className="flex-1 grid grid-cols-3 gap-2">
              <Select value={condition.field} onValueChange={(val) => onUpdate(index, "field", val)}>
                <SelectTrigger><SelectValue placeholder={t("invoices.rule_form.select_field")} /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="invoice.totalAmount">{t("invoices.rule_form.field_total_amount")}</SelectItem>
                  <SelectItem value="invoice.customerName">{t("invoices.rule_form.field_customer_name")}</SelectItem>
                  <SelectItem value="invoice.customerEmail">{t("invoices.rule_form.field_customer_email")}</SelectItem>
                  <SelectItem value="invoice.notes">{t("invoices.rule_form.field_notes")}</SelectItem>
                  <SelectItem value="items.length">{t("invoices.rule_form.field_items_count")}</SelectItem>
                  <SelectItem value="customer.identification">{t("invoices.rule_form.field_identification")}</SelectItem>
                </SelectContent>
              </Select>

              <Select value={condition.operator} onValueChange={(val) => onUpdate(index, "operator", val)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="equals">{t("invoices.rule_form.op_equals")}</SelectItem>
                  <SelectItem value="greaterThan">{t("invoices.rule_form.op_greater")}</SelectItem>
                  <SelectItem value="lessThan">{t("invoices.rule_form.op_less")}</SelectItem>
                  <SelectItem value="contains">{t("invoices.rule_form.op_contains")}</SelectItem>
                </SelectContent>
              </Select>

              <Input placeholder={t("invoices.rule_form.value_placeholder")} value={condition.value ?? ""} onChange={(e) => onUpdate(index, "value", e.target.value)} />
            </div>
            <Button type="button" variant="ghost" size="icon" onClick={() => onRemove(index)} disabled={conditions.length === 1}>
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        ))}
        <Button type="button" variant="outline" onClick={onAdd}>
          <Plus className="mr-2 h-4 w-4" />{t("invoices.rule_form.add_condition")}
        </Button>
      </CardContent>
    </Card>
  );
}

