"use client";

import type { EventCollectionSaleResource } from "../types";
import { TableCell, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Pencil, Trash2, User } from "lucide-react";
import { formatPrice } from "@/lib/utils";
import { useTranslation } from "@/context/i18n-context";
import { getSaleDisplayName } from "./salesHelpers";

interface Props {
  sale: EventCollectionSaleResource;
  onEdit: (sale: EventCollectionSaleResource) => void;
  onDelete: (sale: EventCollectionSaleResource) => void;
}

export function SaleTableRow({ sale, onEdit, onDelete }: Props) {
  const { t } = useTranslation();
  const attrs = sale.attributes;
  const displayName = getSaleDisplayName(sale);

  return (
    <TableRow>
      <TableCell className="font-medium">{attrs.item?.data?.name ?? t("eventCollections.sales.unknown_item")}</TableCell>
      <TableCell>
        <div className="flex items-center gap-2">
          {attrs.member?.data ? <User className="size-3.5 text-muted-foreground shrink-0" aria-hidden="true" /> : null}
          <span className="text-sm">{displayName}</span>
        </div>
      </TableCell>
      <TableCell className="text-right font-mono">{attrs.quantity}</TableCell>
      <TableCell className="text-right font-semibold">{formatPrice(parseFloat(attrs.total_price))}</TableCell>
      <TableCell className="text-sm text-muted-foreground">{attrs.sale_date}</TableCell>
      <TableCell className="text-right">
        <div className="flex items-center justify-end gap-1">
          <Button variant="ghost" size="icon" aria-label={t("eventCollections.sales.edit_aria", { item: attrs.item?.data?.name ?? "" })} onClick={() => onEdit(sale)}>
            <Pencil className="size-4" aria-hidden="true" />
          </Button>
          <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive" aria-label={t("eventCollections.sales.delete_aria", { item: attrs.item?.data?.name ?? "" })} onClick={() => onDelete(sale)}>
            <Trash2 className="size-4" aria-hidden="true" />
          </Button>
        </div>
      </TableCell>
    </TableRow>
  );
}
