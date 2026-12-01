"use client";

import type { EventCollectionPaymentResource } from "../types";
import { Table, TableBody, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatPrice } from "@/lib/utils";
import { useTranslation } from "@/context/i18n-context";
import { PaymentTableRow } from "./PaymentTableRow";

interface Props {
  payments: EventCollectionPaymentResource[];
  totalAmount: number;
  onEdit: (payment: EventCollectionPaymentResource) => void;
  onDelete: (payment: EventCollectionPaymentResource) => void;
}

export function PaymentTableContent({ payments, totalAmount, onEdit, onDelete }: Props) {
  const { t } = useTranslation();

  return (
    <>
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t("eventCollections.payments.col_person")}</TableHead>
              <TableHead className="text-right">{t("eventCollections.payments.col_amount")}</TableHead>
              <TableHead>{t("eventCollections.payments.col_method")}</TableHead>
              <TableHead>{t("eventCollections.payments.col_date")}</TableHead>
              <TableHead>{t("eventCollections.payments.col_status")}</TableHead>
              <TableHead>{t("eventCollections.payments.col_notes")}</TableHead>
              <TableHead className="text-right">{t("eventCollections.payments.col_actions")}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {payments.map((p) => (
              <PaymentTableRow key={p.id} payment={p} onEdit={onEdit} onDelete={onDelete} />
            ))}
          </TableBody>
        </Table>
      </div>

      <div className="flex justify-end mt-3">
        <p className="text-sm text-muted-foreground">
          {t("eventCollections.payments.total_label")}: <span className="font-semibold text-foreground">{formatPrice(totalAmount)}</span>{" "}
          {payments.length === 1
            ? t("eventCollections.payments.count_singular", { count: payments.length })
            : t("eventCollections.payments.count_plural", { count: payments.length })}
        </p>
      </div>
    </>
  );
}
