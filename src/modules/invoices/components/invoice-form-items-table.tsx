import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { IncomeCombobox } from "@/modules/incomes/components/income-combobox";
import { ExpenseCombobox } from "@/modules/expenses/components/expense-combobox";
import { InvoiceItemResource } from "../types/invoices";
import { InvoiceItemFormItem } from "./invoice-form-types";
import { TFunction } from "@/context/i18n-context";
import type { ExpenseResource } from "@/modules/expenses/types/expenses";
import type { IncomeResource } from "@/modules/incomes/types/incomes";

interface ItemsTableProps {
  invoiceType: "sale" | "purchase";
  selectedChurchId?: number;
  existingItems: InvoiceItemResource[];
  items: InvoiceItemFormItem[];
  onAddExpense: (expense: ExpenseResource | null) => void;
  onAddIncome: (income: IncomeResource | null) => void;
  onRemoveItem: (index: number) => void;
  t: TFunction;
}

export function InvoiceFormItemsTable({
  invoiceType,
  selectedChurchId,
  existingItems,
  items,
  onAddExpense,
  onAddIncome,
  onRemoveItem,
  t,
}: ItemsTableProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">
          {invoiceType === "sale" ? t("invoices.form.add_from_incomes") : t("invoices.form.add_from_expenses")}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {existingItems.length > 0 && (
          <div className="space-y-2">
            <Label className="text-sm text-muted-foreground">{t("invoices.form.current_items")}</Label>
            <div className="border rounded-md divide-y">
              {existingItems.map((item) => (
                <div key={item.id} className="flex justify-between items-center p-2 text-sm">
                  <div className="flex flex-col">
                    <span>{item.attributes.description}</span>
                    <span className="text-xs text-muted-foreground">
                      {item.attributes.quantity} × ${Number(item.attributes.unit_price).toLocaleString()}
                    </span>
                  </div>
                  <span className="font-medium">${Number(item.attributes.total_amount).toLocaleString()}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="space-y-2">
          <Label>
            {invoiceType === "sale" ? t("invoices.form.add_income_item") : t("invoices.form.add_expense_item")}
          </Label>
          {invoiceType === "sale" ? (
            <IncomeCombobox onSelect={onAddIncome} churchId={selectedChurchId} />
          ) : (
            <ExpenseCombobox onSelect={onAddExpense} churchId={selectedChurchId} />
          )}
          <p className="text-[0.8rem] text-muted-foreground">
            {invoiceType === "sale" ? t("invoices.form.income_hint") : t("invoices.form.expense_hint")}
          </p>
        </div>

        {items.length > 0 && (
          <div className="space-y-2">
            <div className="border rounded-md p-2 space-y-2">
              <h5 className="text-xs font-semibold text-muted-foreground">{t("invoices.form.selected_items")}</h5>
              {items.map((item, index) => (
                <div key={index} className="flex justify-between items-center text-sm p-1 hover:bg-muted/50 rounded">
                  <span>{item.description} (x{item.quantity})</span>
                  <div className="flex items-center gap-2">
                    <span className="font-medium">${(item.quantity * item.unit_price).toLocaleString()}</span>
                    <Button type="button" variant="ghost" size="sm" className="h-6 w-6 p-0 text-destructive" onClick={() => onRemoveItem(index)}>
                      <Plus className="h-4 w-4 rotate-45" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

