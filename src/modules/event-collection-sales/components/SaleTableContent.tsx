"use client";

import type { EventCollectionSaleResource } from "../types";
import { Table, TableBody, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatPrice } from "@/lib/utils";
import { useTranslation } from "@/context/i18n-context";
import { SaleTableRow } from "./SaleTableRow";

interface Props {
  sales: EventCollectionSaleResource[];
  totalRevenue: number;
  totalUnits: number;
  onEdit: (sale: EventCollectionSaleResource) => void;
  onDelete: (sale: EventCollectionSaleResource) => void;
}

export function SaleTableContent({ sales, totalRevenue, totalUnits, onEdit, onDelete }: Props) {
  const { t } = useTranslation();

  return (
    <>
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t("eventCollections.sales.col_item")}</TableHead>
              <TableHead>{t("eventCollections.sales.col_person")}</TableHead>
              <TableHead className="text-right">{t("eventCollections.sales.col_quantity")}</TableHead>
              <TableHead className="text-right">{t("eventCollections.sales.col_total")}</TableHead>
              <TableHead>{t("eventCollections.sales.col_date")}</TableHead>
              <TableHead className="text-right">{t("eventCollections.sales.col_actions")}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sales.map((s) => (
              <SaleTableRow key={s.id} sale={s} onEdit={onEdit} onDelete={onDelete} />
            ))}
          </TableBody>
        </Table>
      </div>

      <div className="flex justify-between items-center mt-3 text-sm text-muted-foreground">
        <p>
          {t("eventCollections.sales.units_sold")}: <span className="font-semibold text-foreground">{totalUnits}</span>
        </p>
        <p>
          {t("eventCollections.sales.total_label")}: <span className="font-semibold text-foreground">{formatPrice(totalRevenue)}</span>{" "}
          {sales.length === 1
            ? t("eventCollections.sales.count_singular", { count: sales.length })
            : t("eventCollections.sales.count_plural", { count: sales.length })}
        </p>
      </div>
    </>
  );
}
