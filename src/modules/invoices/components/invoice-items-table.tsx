import { Button } from "@/components/ui/button";
import { formatPrice } from "@/lib/utils";
import { Trash2, Edit } from "lucide-react";
import { InvoiceItemResource } from "../types/invoices";
import { TFunction } from "@/context/i18n-context";

interface TableProps {
  items: InvoiceItemResource[];
  showForm: boolean;
  onEdit: (item: InvoiceItemResource) => void;
  onDelete: (id: number) => void;
  t: TFunction;
}

export function InvoiceItemsTable({ items, showForm, onEdit, onDelete, t }: TableProps) {
  if (items.length === 0) {
    return <div className="p-8 text-center text-muted-foreground">{t("invoices.items_dialog.empty")}</div>;
  }

  return (
    <div className="divide-y">
      {items.map((item) => (
        <div key={item.id} className="p-4 hover:bg-muted/50">
          <div className="flex justify-between items-start">
            <div className="flex-1">
              <div className="font-medium">{item.attributes.description}</div>
              {item.attributes.sku && (
                <div className="text-sm text-muted-foreground">SKU: {item.attributes.sku}</div>
              )}
              <div className="text-sm text-muted-foreground mt-1">
                {item.attributes.quantity} x ${formatPrice(item.attributes.unit_price)} = ${formatPrice(item.attributes.total_amount)}
              </div>
              {item.attributes.tax_rate && Number(item.attributes.tax_rate) > 0 && (
                <div className="text-xs text-muted-foreground">
                  {t("invoices.items_dialog.iva_label")} {item.attributes.tax_rate}%: ${formatPrice(item.attributes.tax_amount ?? "0")}
                </div>
              )}
              {item.attributes.discount_rate && Number(item.attributes.discount_rate) > 0 && (
                <div className="text-xs text-muted-foreground">
                  {t("invoices.items_dialog.discount_label")} {item.attributes.discount_rate}%: -${formatPrice(item.attributes.discount_amount ?? "0")}
                </div>
              )}
            </div>
            <div className="flex gap-2">
              <Button variant="ghost" size="sm" onClick={() => onEdit(item)} disabled={showForm}>
                <Edit className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="sm" onClick={() => onDelete(Number(item.id))} disabled={items.length <= 1 || showForm}>
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

