"use client"

import { Button } from "@/components/ui/button"
import { Send, FileCheck, MoreHorizontal } from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import type { InvoiceResource } from "@/modules/invoices/types/invoices"
import type { TFunction } from "@/context/i18n-context"

interface InvoiceCustomActionsProps {
  invoice: InvoiceResource
  billing_software?: string
  onManageItems: (invoice: InvoiceResource) => void
  onSendToProvider: (invoice: InvoiceResource, provider: "dataico" | "siigo") => void
  t: TFunction
}

export function InvoiceCustomActions({
  invoice,
  billing_software,
  onManageItems,
  onSendToProvider,
  t,
}: InvoiceCustomActionsProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="sm">
          <MoreHorizontal className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel>{t("invoices.table.actions")}</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => onManageItems(invoice)}>
          <FileCheck className="mr-2 h-4 w-4" />
          {t("invoices.table.manage_items")}
        </DropdownMenuItem>

        {invoice.attributes.status === "draft" && (
          <>
            {billing_software === "dataico" && (
              <DropdownMenuItem onClick={() => onSendToProvider(invoice, "dataico")}>
                <Send className="mr-2 h-4 w-4" />
                {t("invoices.table.send_to_dataico")}
              </DropdownMenuItem>
            )}
            {billing_software === "siigo" && (
              <DropdownMenuItem onClick={() => onSendToProvider(invoice, "siigo")}>
                <Send className="mr-2 h-4 w-4" />
                {t("invoices.table.send_to_siigo")}
              </DropdownMenuItem>
            )}
          </>
        )}

        {invoice.attributes.status === "sent" && (
          <DropdownMenuItem>
            <FileCheck className="mr-2 h-4 w-4" />
            {t("invoices.table.view_in_provider")} ({invoice.attributes.provider})
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

