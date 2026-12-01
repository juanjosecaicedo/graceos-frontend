"use client";

import { EventCollectionItemResource } from "../../types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Pencil, Trash2 } from "lucide-react";
import { formatPrice } from "@/lib/utils";
import { TFunction } from "@/context/i18n-context";

interface ItemTableRowsProps {
  items: EventCollectionItemResource[];
  onEdit: (item: EventCollectionItemResource) => void;
  onDelete: (item: EventCollectionItemResource) => void;
  t: TFunction;
}

export function ItemTableRows({ items, onEdit, onDelete, t }: ItemTableRowsProps) {
  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{t("eventCollections.items.name")}</TableHead>
            <TableHead>{t("eventCollections.items.description")}</TableHead>
            <TableHead className="text-right">{t("eventCollections.items.price")}</TableHead>
            <TableHead className="text-center">{t("eventCollections.items.stock")}</TableHead>
            <TableHead className="text-right">{t("eventCollections.items.actions")}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.map((item) => {
            const attrs = item.attributes;
            return (
              <TableRow key={item.id}>
                <TableCell className="font-medium">{attrs.name}</TableCell>
                <TableCell className="text-muted-foreground text-sm max-w-[200px] truncate">
                  {attrs.description ?? "—"}
                </TableCell>
                <TableCell className="text-right font-semibold">
                  {formatPrice(parseFloat(attrs.price))}
                </TableCell>
                <TableCell className="text-center">
                  <Badge variant={attrs.stock > 0 ? "default" : "secondary"}>{attrs.stock}</Badge>
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex items-center justify-end gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={t("eventCollections.items.edit_aria", { name: attrs.name })}
                      onClick={() => onEdit(item)}
                    >
                      <Pencil className="size-4" aria-hidden="true" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="text-destructive hover:text-destructive"
                      aria-label={t("eventCollections.items.delete_aria", { name: attrs.name })}
                      onClick={() => onDelete(item)}
                    >
                      <Trash2 className="size-4" aria-hidden="true" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
