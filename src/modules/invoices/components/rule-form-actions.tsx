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
import { RuleActionItem } from "./rule-form-types";
import { TFunction } from "@/context/i18n-context";

interface ActionsProps {
  actions: RuleActionItem[];
  onAdd: () => void;
  onRemove: (index: number) => void;
  onUpdate: (index: number, key: string, value: string) => void;
  t: TFunction;
}

export function RuleFormActions({ actions, onAdd, onRemove, onUpdate, t }: ActionsProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("invoices.rule_form.actions_title")}</CardTitle>
        <CardDescription>{t("invoices.rule_form.actions_desc")}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {actions.map((action, index) => (
          <div key={index} className="flex gap-2 items-start p-4 border rounded-lg">
            <div className="flex-1 grid grid-cols-3 gap-2">
              <Select value={action.type} onValueChange={(val) => onUpdate(index, "type", val)}>
                <SelectTrigger><SelectValue placeholder={t("invoices.rule_form.select_action_type")} /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="setField">{t("invoices.rule_form.action_set_field")}</SelectItem>
                  <SelectItem value="calculateTax">{t("invoices.rule_form.action_calc_tax")}</SelectItem>
                  <SelectItem value="applyDiscount">{t("invoices.rule_form.action_apply_discount")}</SelectItem>
                  <SelectItem value="setCustomer">{t("invoices.rule_form.action_set_customer")}</SelectItem>
                  <SelectItem value="addNote">{t("invoices.rule_form.action_add_note")}</SelectItem>
                </SelectContent>
              </Select>

              {action.type === "setField" && (
                <Select value={action.field ?? ""} onValueChange={(val) => onUpdate(index, "field", val)}>
                  <SelectTrigger><SelectValue placeholder={t("invoices.rule_form.select_field")} /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="notes">{t("invoices.rule_form.field_notes")}</SelectItem>
                    <SelectItem value="prefix">{t("invoices.rule_form.field_prefix")}</SelectItem>
                    <SelectItem value="status">{t("invoices.rule_form.field_status")}</SelectItem>
                  </SelectContent>
                </Select>
              )}

              <Input placeholder={t("invoices.rule_form.action_value_placeholder")} value={action.value ?? ""} onChange={(e) => onUpdate(index, "value", e.target.value)} />
            </div>
            <Button type="button" variant="ghost" size="icon" onClick={() => onRemove(index)} disabled={actions.length === 1}>
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        ))}
        <Button type="button" variant="outline" onClick={onAdd}>
          <Plus className="mr-2 h-4 w-4" />{t("invoices.rule_form.add_action")}
        </Button>
      </CardContent>
    </Card>
  );
}

