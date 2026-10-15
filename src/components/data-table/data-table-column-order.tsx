"use client";

import React, { useMemo, useState } from "react";
import { type Column, type RowData, type Table } from "@tanstack/react-table";
import {
  ArrowLeftRight,
  GripVertical,
  RotateCcw,
  EyeOff,
  Check,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Sheet,
  SheetTrigger,
  SheetContent,
  SheetHeader,
  SheetFooter,
  SheetTitle,
  SheetDescription,
  SheetClose,
} from "@/components/ui/sheet";
import {
  Sortable,
  SortableItem,
  SortableItemHandle,
} from "@/components/reui/sortable";
import { useTranslation } from "@/context/i18n-context";
import { cn } from "@/lib/utils";

export function getColumnHeaderTitle<TData extends RowData>(
  column: Column<TData, unknown>,
): string | React.ReactNode {
  const header = column.columnDef.header;
  if (typeof header === "string" && header.trim().length > 0) return header;
  if (typeof header === "number") return String(header);
  if (
    typeof column.id === "string" &&
    column.id !== "actions" &&
    column.id !== "select"
  ) {
    const words = column.id
      .replace(/([A-Z])/g, " $1")
      .replace(/_/g, " ")
      .trim();
    return words.charAt(0).toUpperCase() + words.slice(1);
  }
  return column.id;
}

export interface DataTableColumnOrderItem {
  id: string;
  label: string | React.ReactNode;
  isVisible?: boolean;
}

export interface DataTableColumnOrderProps<TData extends RowData = RowData> {
  table: Table<TData>;
  onOrderChange: (newContentOrderIds: string[]) => void;
  onResetOrder: () => void;
  isCustomOrdered?: boolean;
  onResetSizing?: () => void;
  isCustomSized?: boolean;
}

export function DataTableColumnOrder<TData extends RowData = RowData>({
  table,
  onOrderChange,
  onResetOrder,
  isCustomOrdered = false,
  onResetSizing,
  isCustomSized = false,
}: DataTableColumnOrderProps<TData>) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);

  const tableState = table.getState?.();
  const columnOrder = tableState?.columnOrder;
  const columnVisibility = tableState?.columnVisibility;

  // Derive reorderable columns (excluding fixed 'select' and 'actions' columns)
  const currentColumns = useMemo(() => {
    // Reference state variables to trigger recomputation when table order or visibility changes
    void columnOrder;
    void columnVisibility;
    const leafCols = table.getAllLeafColumns?.() ?? [];
    return leafCols
      .filter((col) => col.id !== "select" && col.id !== "actions")
      .map((col) => ({
        id: col.id,
        label: getColumnHeaderTitle(col),
        isVisible: col.getIsVisible?.() ?? true,
      }));
  }, [table, columnOrder, columnVisibility]);

  // If there are no columns or only 1 column, ordering is not needed
  if (currentColumns.length <= 1) {
    return null;
  }

  const handleValueChange = (newItems: DataTableColumnOrderItem[]) => {
    const newOrderIds = newItems.map((item) => item.id);
    onOrderChange(newOrderIds);
  };

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className={cn(
            "h-9 gap-1.5 px-3 text-xs font-medium border-border hover:bg-accent transition-colors",
            isCustomOrdered && "border-primary/50 bg-primary/5 text-primary",
          )}
          title={t("data_table.reorder_columns")}
          aria-label={t("data_table.reorder_columns")}
        >
          <ArrowLeftRight className="size-3.5 text-muted-foreground" />
          <span className="hidden sm:inline">{t("data_table.reorder_columns")}</span>
          {isCustomOrdered && (
            <span className="size-1.5 rounded-full bg-primary shrink-0" />
          )}
        </Button>
      </SheetTrigger>

      <SheetContent
        side="right"
        className="w-full sm:max-w-md data-[side=right]:sm:max-w-md flex flex-col p-0 gap-0"
      >
        <SheetHeader className="p-4 sm:p-5 border-b border-border bg-muted/20">
          <div className="flex items-start gap-3">
            <div className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary shrink-0 mt-0.5">
              <ArrowLeftRight className="size-4.5" />
            </div>
            <div className="space-y-1 min-w-0 pr-6">
              <div className="flex items-center gap-2">
                <SheetTitle className="text-base font-semibold text-foreground">
                  {t("data_table.reorder_columns")}
                </SheetTitle>
                <Badge
                  variant="secondary"
                  className="text-[10px] font-mono px-1.5 py-0"
                >
                  {currentColumns.length} {t("data_table.columns_count")}
                </Badge>
              </div>
              <SheetDescription className="text-xs text-muted-foreground leading-relaxed">
                {t("data_table.reorder_columns_desc")}
              </SheetDescription>
            </div>
          </div>
        </SheetHeader>

        {/* Helper Bar */}
        <div className="px-4 py-2 border-b border-border/50 bg-muted/10 flex items-center justify-between text-[11px] text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <GripVertical className="size-3.5 text-muted-foreground/70" />
            {t("data_table.reorder_hint")}
          </span>
          {isCustomOrdered && (
            <span className="text-primary font-medium flex items-center gap-1">
              <Check className="size-3" />
              {t("data_table.order_saved")}
            </span>
          )}
        </div>

        {/* Column list with Sortable */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-2">
          <Sortable
            value={currentColumns}
            onValueChange={handleValueChange}
            getItemValue={(item) => item.id}
            strategy="vertical"
            className="flex flex-col gap-2"
          >
            {currentColumns.map((item, index) => (
              <SortableItem
                key={item.id}
                value={item.id}
                className={cn(
                  "group flex items-center justify-between gap-3 p-2.5 rounded-xl border border-border/80 bg-card hover:bg-muted/40 hover:border-primary/40 transition-all shadow-2xs select-none",
                )}
              >
                <div className="flex items-center gap-2.5 min-w-0 flex-1">
                  <SortableItemHandle
                    className="p-1 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted/80 transition-colors cursor-grab active:cursor-grabbing"
                    title="Arrastrar para ordenar"
                  >
                    <GripVertical className="size-4 shrink-0" />
                  </SortableItemHandle>
                  <span className="flex size-5 shrink-0 items-center justify-center rounded-md bg-muted/80 text-[11px] font-mono font-medium text-muted-foreground">
                    {index + 1}
                  </span>
                  <span className="text-xs sm:text-sm font-medium text-foreground truncate">
                    {item.label}
                  </span>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  {item.isVisible === false && (
                    <Badge
                      variant="outline"
                      className="text-[10px] text-muted-foreground gap-1 px-1.5 py-0 border-border/60"
                    >
                      <EyeOff className="size-2.5" />
                      <span>{t("data_table.hidden_column")}</span>
                    </Badge>
                  )}
                </div>
              </SortableItem>
            ))}
          </Sortable>
        </div>

        {/* Sheet Footer */}
        <SheetFooter className="p-4 sm:p-5 border-t border-border bg-muted/20 flex flex-row items-center justify-between gap-2 mt-auto">
          <div className="flex items-center gap-2 flex-wrap">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onResetOrder}
              disabled={!isCustomOrdered}
              className="text-xs gap-1.5 text-muted-foreground hover:text-destructive hover:border-destructive/30 transition-colors"
            >
              <RotateCcw className="size-3.5" />
              <span>{t("data_table.reset_order")}</span>
            </Button>

            {onResetSizing && isCustomSized && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={onResetSizing}
                className="text-xs gap-1.5 text-muted-foreground hover:text-destructive hover:border-destructive/30 transition-colors"
                title={t("data_table.reset_sizing")}
              >
                <RotateCcw className="size-3.5" />
                <span>{t("data_table.reset_sizing")}</span>
              </Button>
            )}
          </div>

          <SheetClose asChild>
            <Button size="sm" className="text-xs px-4">
              {t("data_table.close")}
            </Button>
          </SheetClose>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}

export default DataTableColumnOrder;
