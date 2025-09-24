'use client'

import {Column, RowData} from "@tanstack/react-table";
import React, {Dispatch, SetStateAction} from "react";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent, DropdownMenuSeparator,
  DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import {Columns3} from "lucide-react";
import {Button} from "@/components/ui/button";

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
  console.log(columns)
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2">
          <Columns3 className="size-4"/>
          Columnas
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-48">
        <DropdownMenuCheckboxItem
          className="font-bold"
          checked={isAllColumnsVisible}
          onCheckedChange={toggleAllColumnsVisibilityHandler}>
          Alternar todo
        </DropdownMenuCheckboxItem>
        <DropdownMenuSeparator className="border"/>
        {columns.map((column) => (
          <DropdownMenuCheckboxItem
            key={column.id}
            checked={column.getIsVisible()}
            onCheckedChange={(value) => column.toggleVisibility(!!value)}
          >
            {column.columnDef.header as React.ReactNode}
          </DropdownMenuCheckboxItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}