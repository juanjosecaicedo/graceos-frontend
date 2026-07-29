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
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2">
          <Settings2 className="size-4" />
          Configuración
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-48">
        <DropdownMenuCheckboxItem
          className="font-bold"
          checked={isAllColumnsVisible}
          onCheckedChange={toggleAllColumnsVisibilityHandler}>
          Alternar todo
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