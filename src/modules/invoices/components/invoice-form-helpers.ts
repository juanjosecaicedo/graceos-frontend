import type { InvoiceFormValues } from "./invoice-form-types"
import type { CreateInvoiceBody, InvoiceAttributes } from "../types/invoices"

export function getDefaultInvoiceFormValues(
  initial_data?: InvoiceAttributes
): InvoiceFormValues {
  const invoiceType: "sale" | "purchase" =
    initial_data?.type === "purchase" ? "purchase" : "sale"

  return {
    type: invoiceType,
    church_id: initial_data?.church_id,
    issue_date: initial_data?.issue_date ? new Date(initial_data.issue_date) : new Date(),
    due_date: initial_data?.due_date ? new Date(initial_data.due_date) : undefined,
    total_amount: initial_data?.total_amount ? Number(initial_data.total_amount) : 0,
    customer_name: initial_data?.customer_name ?? "",
    customer_identification: initial_data?.customer_identification ?? "",
    customer_email: initial_data?.customer_email ?? "",
    notes: initial_data?.notes ?? "",
    prefix: initial_data?.prefix ?? "",
    commercial_user_id: initial_data?.commercial_user_id ?? undefined,
    send_immediately: false,
    items: [],
  }
}

export function buildCreateInvoiceBody(values: InvoiceFormValues): CreateInvoiceBody {
  return {
    type: values.type,
    church_id: values.church_id,
    issue_date: values.issue_date.toISOString().split("T")[0],
    due_date: values.due_date ? values.due_date.toISOString().split("T")[0] : undefined,
    total_amount: values.total_amount,
    customer_name: values.customer_name || undefined,
    customer_identification: values.customer_identification || undefined,
    customer_email: values.customer_email || undefined,
    notes: values.notes || undefined,
    prefix: values.prefix || undefined,
    commercial_user_id: values.commercial_user_id,
    send_immediately: values.send_immediately,
  }
}
