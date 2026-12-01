"use client";

import { useRouter } from "next/navigation";
import { useTranslation } from "@/context/i18n-context";
import { InvoiceFormProps } from "./invoice-form-types";
import { useInvoiceFormState } from "./useInvoiceFormState";
import { InvoiceFormBasicFields } from "./invoice-form-basic-fields";
import { InvoiceFormCustomerFields } from "./invoice-form-customer-fields";
import { InvoiceFormItemsTable } from "./invoice-form-items-table";
import { InvoiceFormTotals } from "./invoice-form-totals";

export function InvoiceForm({ mode, id, initial_data }: InvoiceFormProps) {
  const router = useRouter();
  const { t } = useTranslation();

  const {
    form,
    items,
    invoice_type,
    selected_church_id,
    existing_items,
    handle_add_expense,
    handle_add_income,
    handle_remove_item,
    on_submit,
    is_pending,
  } = useInvoiceFormState({ mode, id, initial_data });

  return (
    <form onSubmit={form.handleSubmit(on_submit)} className="space-y-6">
      <InvoiceFormBasicFields form={form} t={t} />

      <InvoiceFormItemsTable
        invoiceType={invoice_type}
        selectedChurchId={selected_church_id}
        existingItems={existing_items}
        items={items}
        onAddExpense={handle_add_expense}
        onAddIncome={handle_add_income}
        onRemoveItem={handle_remove_item}
        t={t}
      />

      <InvoiceFormCustomerFields form={form} t={t} />

      <InvoiceFormTotals
        form={form}
        mode={mode}
        isPending={is_pending}
        onCancel={() => router.push("/finances/invoices")}
        t={t}
      />
    </form>
  );
}
