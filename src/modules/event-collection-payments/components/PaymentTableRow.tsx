"use client";

import type { EventCollectionPaymentResource } from "../types";
import { TableCell, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Pencil, Trash2, User } from "lucide-react";
import { formatPrice } from "@/lib/utils";
import { useTranslation } from "@/context/i18n-context";
import { getPaymentDisplayName, getPaymentMethodLabel, getPaymentStatusLabel } from "./paymentHelpers";

interface Props {
  payment: EventCollectionPaymentResource;
  onEdit: (payment: EventCollectionPaymentResource) => void;
  onDelete: (payment: EventCollectionPaymentResource) => void;
}

export function PaymentTableRow({ payment, onEdit, onDelete }: Props) {
  const { t } = useTranslation();
  const attrs = payment.attributes;
  const displayName = getPaymentDisplayName(payment);

  return (
    <TableRow>
      <TableCell>
        <div className="flex items-center gap-2">
          {attrs.member?.data ? <User className="size-3.5 text-muted-foreground shrink-0" aria-hidden="true" /> : null}
          <span className="font-medium text-sm">{displayName}</span>
        </div>
      </TableCell>
      <TableCell className="text-right font-semibold">{formatPrice(parseFloat(attrs.amount))}</TableCell>
      <TableCell className="text-sm text-muted-foreground">{getPaymentMethodLabel(attrs.payment_method, t)}</TableCell>
      <TableCell className="text-sm text-muted-foreground">{attrs.payment_date}</TableCell>
      <TableCell>
        <Badge variant={attrs.status === "completed" ? "default" : attrs.status === "cancelled" ? "destructive" : "secondary"}>
          {getPaymentStatusLabel(attrs.status, t)}
        </Badge>
      </TableCell>
      <TableCell className="text-sm text-muted-foreground max-w-[160px] truncate">{attrs.notes ?? "—"}</TableCell>
      <TableCell className="text-right">
        <div className="flex items-center justify-end gap-1">
          <Button variant="ghost" size="icon" aria-label={t("eventCollections.payments.edit_aria", { person: displayName })} onClick={() => onEdit(payment)}>
            <Pencil className="size-4" aria-hidden="true" />
          </Button>
          <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive" aria-label={t("eventCollections.payments.delete_aria", { person: displayName })} onClick={() => onDelete(payment)}>
            <Trash2 className="size-4" aria-hidden="true" />
          </Button>
        </div>
      </TableCell>
    </TableRow>
  );
}
