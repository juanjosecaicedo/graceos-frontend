"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useTranslation } from "@/context/i18n-context";
import type { ItemResource } from "../../types/inventory";
import { formatMoney } from "../../utils/format";
import { ProductPhoto } from "../sell/product-photo";
import { StockLabel } from "../stock-label";
import { VariantStock } from "./variant-stock";

const HEAD = "h-11 font-medium text-muted-foreground";

interface Props {
  collectionId: string;
  items: ItemResource[];
  canEdit: boolean;
}

/** Para pantallas anchas; en las demás se usa `InventoryCards`. */
export function InventoryTable({ collectionId, items, canEdit }: Props) {
  const { t, locale } = useTranslation();

  return (
    <div className="hidden overflow-hidden rounded-xl bg-card ring-1 ring-foreground/10 md:block">
      <Table>
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            <TableHead className={`${HEAD} pl-4`}>{t("eventCollections.inventory.item")}</TableHead>
            <TableHead className={`${HEAD} text-right`}>{t("eventCollections.inventory.price")}</TableHead>
            <TableHead className={`${HEAD} text-right`}>{t("eventCollections.inventory.entered")}</TableHead>
            <TableHead className={`${HEAD} text-right`}>{t("eventCollections.inventory.left")}</TableHead>
            <TableHead className={`${HEAD} pl-6`}>{t("eventCollections.inventory.available")}</TableHead>
            {canEdit && <TableHead><span className="sr-only">{t("eventCollections.inventory.actions")}</span></TableHead>}
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.map(({ id, attributes: item }) => (
            <TableRow key={id}>
              <TableCell className="py-3 pl-4 whitespace-normal">
                <div className="flex items-center gap-3">
                  <ProductPhoto url={item.image_url} className="size-10" />
                  <span className="font-semibold">{item.name}</span>
                </div>
              </TableCell>
              <TableCell className="text-right tabular-nums">{formatMoney(item.price, locale)}</TableCell>
              <TableCell className="text-right tabular-nums">{item.entered_units}</TableCell>
              <TableCell className="text-right tabular-nums">{item.left_units}</TableCell>
              <TableCell className="pl-6 whitespace-normal">
                <StockLabel item={item} className="font-semibold" />
                <VariantStock variants={item.variants} />
              </TableCell>
              {canEdit && (
                <TableCell className="pr-3 text-right">
                  <Button asChild variant="ghost">
                    <Link href={`/${locale}/event-collections/${collectionId}/items/${id}/edit`} aria-label={t("eventCollections.inventory.edit_item", { name: item.name })}>{t("eventCollections.actions.edit")}</Link>
                  </Button>
                </TableCell>
              )}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
