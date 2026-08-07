'use client'

import { Column, RowData } from "@tanstack/react-table";
import React from "react";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent, DropdownMenuSeparator,
  DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import { Settings2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/context/i18n-context";

export default function DataTableColumnVisibility<TData extends RowData>(
  {
    columns,
    isAllColumnsVisible,
    toggleAllColumnsVisibilityHandler,
  }: {
    columns: Column<TData, unknown>[];
    isAllColumnsVisible: boolean;
    toggleAllColumnsVisibilityHandler: (event: unknown) => void
  }) {
  const { t } = useTranslation()

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2">
          <Settings2 className="size-4" />
          {t('data_table.configuration')}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-48">
        <DropdownMenuCheckboxItem
          className="font-bold"
          checked={isAllColumnsVisible}
          onCheckedChange={toggleAllColumnsVisibilityHandler}>
          {t('data_table.toggle_all')}
        </DropdownMenuCheckboxItem>
        <DropdownMenuSeparator className="border" />
        {columns.map((column) => (
          <DropdownMenuCheckboxItem
            key={column.id}
            checked={column.getIsVisible()}
            onCheckedChange={(value) => column.toggleVisibility(value)}
          >
            {column.columnDef.header as React.ReactNode}
          </DropdownMenuCheckboxItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}