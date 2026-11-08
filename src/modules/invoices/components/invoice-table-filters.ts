import type { InvoiceFilters } from "@/modules/invoices/types/invoices"
import type { TFunction } from "@/context/i18n-context"
import { handleGenericFilterChange } from "@/lib/utils"
import type { Dispatch, SetStateAction } from "react"

export function getInvoiceTableFilters(
  filters_data: InvoiceFilters,
  set_filters_data: Dispatch<SetStateAction<InvoiceFilters>>,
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
      value: filters_data.type ?? "all",
      onChange: (val?: string) => handleGenericFilterChange("type", val, set_filters_data),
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
      value: filters_data.status ?? "all",
      onChange: (val?: string) => handleGenericFilterChange("status", val, set_filters_data),
    },
    {
      key: "provider",
      label: t("invoices.filters.provider"),
      options: [
        { label: t("invoices.filters.all"), value: "all" },
        { label: "Dataico", value: "dataico" },
        { label: "Siigo", value: "siigo" },
      ],
      value: filters_data.provider ?? "all",
      onChange: (val?: string) => handleGenericFilterChange("provider", val, set_filters_data),
    },
  ]
}
