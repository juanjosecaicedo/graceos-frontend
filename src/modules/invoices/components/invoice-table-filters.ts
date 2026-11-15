import type { TFunction } from "@/context/i18n-context"

interface InvoiceFilterValues {
  type: string
  status: string
  provider: string
}

type SetInvoiceFilter = (key: "type" | "status" | "provider", value: string) => void

export function getInvoiceTableFilters(
  filters: InvoiceFilterValues,
  setFilter: SetInvoiceFilter,
  t: TFunction
) {
  return [
    {
      key: "type",
      label: t("invoices.filters.type"),
      options: [
        { label: t("invoices.filters.all"), value: "all" },
        { label: t("invoices.form.type_sale"), value: "sale" },
        { label: t("invoices.form.type_purchase"), value: "purchase" },
      ],
      value: filters.type || "all",
      onChange: (val?: string) => setFilter("type", val ?? "all"),
    },
    {
      key: "status",
      label: t("invoices.filters.status"),
      options: [
        { label: t("invoices.filters.all"), value: "all" },
        { label: t("invoices.filters.status_draft"), value: "draft" },
        { label: t("invoices.filters.status_sent"), value: "sent" },
        { label: t("invoices.filters.status_paid"), value: "paid" },
        { label: t("invoices.filters.status_cancelled"), value: "cancelled" },
        { label: t("invoices.filters.status_error"), value: "error" },
      ],
      value: filters.status || "all",
      onChange: (val?: string) => setFilter("status", val ?? "all"),
    },
    {
      key: "provider",
      label: t("invoices.filters.provider"),
      options: [
        { label: t("invoices.filters.all"), value: "all" },
        { label: "Dataico", value: "dataico" },
        { label: "Siigo", value: "siigo" },
      ],
      value: filters.provider || "all",
      onChange: (val?: string) => setFilter("provider", val ?? "all"),
    },
  ]
}
