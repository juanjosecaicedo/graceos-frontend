"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import {
  ChevronDownIcon,
  ChevronUpIcon,
  Edit,
  Trash2,
  Inbox,
  ArrowUpDown,
} from "lucide-react";
import {
  createPaginatedRowModel,
  createSortedRowModel,
  flexRender,
  stockFeatures,
  tableFeatures,
  useTable,
  type CellContext,
  type ColumnDef,
  type ColumnSizingState,
  type HeaderContext,
  type PaginationState,
  type RowData,
  type SortingState,
  type Updater,
} from "@tanstack/react-table";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { DataTableToolbar } from "./data-table-toolbar";
import { DataTablePagination } from "./data-table-pagination";
import { DataTableDeleteDialog } from "./data-table-delete-dialog";
import type { DataTableProps } from "./types";
import DataTableColumnVisibility from "@/components/data-table/data-table-column-visibility";
import { DataTableColumnOrder } from "@/components/data-table/data-table-column-order";
import { useTranslation } from "@/context/i18n-context";

export function getColumnDefId<TData extends RowData = RowData>(
  col: ColumnDef<TData, unknown>,
): string {
  const c = col as {
    id?: string;
    accessorKey?: string;
    header?: unknown;
  };
  if (c.id) return String(c.id);
  if (typeof c.accessorKey === "string")
    return c.accessorKey.replace(/\./g, "_");
  if (typeof c.header === "string") return c.header;
  return "";
}

const subscribeToStorage = (callback: () => void) => {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("storage", callback);
  return () => window.removeEventListener("storage", callback);
};

export function DataTable<TData extends RowData = RowData>({
  columns,
  data,
  searchKey,
  searchPlaceholder = "Buscar...",
  onEdit,
  onDelete,
  onRefresh,
  filters = [],
  loading = false,
  pagination,
  toolbar,
  enableSelection = false,
  enableSorting = true,
  enableColumnVisibility = false,
  enableColumnOrdering = true,
  enableColumnSizing = true,
  columnResizeMode = "onChange",
  storageKey,
  tableId,
  onColumnOrderChange,
  onColumnSizingChange,
  enableSearch = true,
  emptyMessage = "No se encontraron resultados.",
  showConfirmOnDelete = false,
  deleteConfirmTitle = "¿Estás seguro?",
  deleteConfirmDescription = "Esta acción no se puede deshacer. Esto eliminará permanentemente el registro.",
  deleteConfirmButtonText = "Eliminar",
  deleteCancelButtonText = "Cancelar",
  onRowClick,
  isRowActive,
  searchValue: externalSearchValue,
  onSearchChange,
  churchValue,
  onChangeChurch,
  onResetFilters,
  actions,
  sortOptions,
  sortKey,
  sortDirection,
  timestamps = false,
  onSortChange,
}: DataTableProps<TData>) {
  "use no memo";
  const [searchValue, setSearchValue] = useState(externalSearchValue ?? "");
  const [prevExternalSearch, setPrevExternalSearch] = useState(externalSearchValue);
  if (
    externalSearchValue !== undefined &&
    externalSearchValue !== prevExternalSearch
  ) {
    setPrevExternalSearch(externalSearchValue);
    setSearchValue(externalSearchValue);
  }
  const lastEmittedSearchRef = useRef(externalSearchValue ?? "");
  const [sorting, setSorting] = useState<SortingState>([]);
  const [rowSelection, setRowSelection] = useState({});
  const [internalPagination, setInternalPagination] = useState<PaginationState>(
    {
      pageIndex: 0,
      pageSize: 10,
    },
  );
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [pendingDeleteId, setPendingDeleteId] = useState<
    string | number | null
  >(null);
  const { t } = useTranslation();

  const handleDeleteClick = useCallback(
    (id: string | number) => {
      if (showConfirmOnDelete) {
        setPendingDeleteId(id);
        setDeleteDialogOpen(true);
      } else {
        onDelete?.(String(id));
      }
    },
    [showConfirmOnDelete, onDelete],
  );

  const handleConfirmDelete = () => {
    if (pendingDeleteId && onDelete) {
      onDelete(String(pendingDeleteId));
    }
    setDeleteDialogOpen(false);
    setPendingDeleteId(null);
  };

  const handleCancelDelete = () => {
    setDeleteDialogOpen(false);
    setPendingDeleteId(null);
  };

  // Add selection column if enabled
  const tableColumns = useMemo<ColumnDef<TData>[]>(() => {
    const existingIds = new Set(columns.map(getColumnDefId).filter(Boolean));

    const timestampColumns: ColumnDef<TData>[] = Array.isArray(timestamps)
      ? timestamps
      : timestamps
        ? [
            ...(!existingIds.has("updated_at")
              ? [
                  {
                    id: "updated_at",
                    size: 160,
                    minSize: 100,
                    maxSize: 300,
                    accessorFn: (row: TData) => {
                      const r = row as { attributes?: { updated_at?: string } };
                      return r?.attributes?.updated_at ?? null;
                    },
                    header: t("data_table.updated_at"),
                    cell: (info: CellContext<TData>) => {
                      const value = info.getValue() as string | null;
                      return (
                        <span className="text-muted-foreground text-xs font-mono">
                          {value ?? "—"}
                        </span>
                      );
                    },
                    enableSorting: false,
                  },
                ]
              : []),
            ...(!existingIds.has("created_at")
              ? [
                  {
                    id: "created_at",
                    size: 160,
                    minSize: 100,
                    maxSize: 300,
                    accessorFn: (row: TData) => {
                      const r = row as { attributes?: { created_at?: string } };
                      return r?.attributes?.created_at ?? null;
                    },
                    header: t("data_table.created_at"),
                    cell: (info: CellContext<TData>) => {
                      const value = info.getValue() as string | null;
                      return (
                        <span className="text-muted-foreground text-xs font-mono">
                          {value ?? "—"}
                        </span>
                      );
                    },
                    enableSorting: false,
                  },
                ]
              : []),
          ]
        : [];

    return [
      ...(enableSelection
        ? [
            {
              id: "select",
              header: ({ table }: HeaderContext<TData>) => (
                <Checkbox
                  checked={
                    table.getIsAllPageRowsSelected()
                      ? true
                      : table.getIsSomePageRowsSelected()
                        ? "indeterminate"
                        : false
                  }
                  onCheckedChange={(value) =>
                    table.toggleAllPageRowsSelected(!!value)
                  }
                  aria-label="Seleccionar todo"
                />
              ),
              cell: ({ row }: CellContext<TData>) => (
                <Checkbox
                  checked={row.getIsSelected()}
                  onCheckedChange={(value) => row.toggleSelected(!!value)}
                  aria-label="Seleccionar fila"
                />
              ),
              size: 32,
              enableSorting: false,
              enableResizing: false,
            },
          ]
        : []),
      ...columns,
      ...timestampColumns,
    ];
  }, [enableSelection, columns, timestamps, t]);

  // Add actions column if edit, delete, or custom actions are provided
  const finalColumns = useMemo<ColumnDef<TData>[]>(() => {
    if (!onEdit && !onDelete && !actions) {
      return tableColumns;
    }

    return [
      ...tableColumns,
      {
        id: "actions",
        header: t("data_table.actions"),
        size: 70,
        enableSorting: false,
        enableResizing: false,
        cell: ({ row }: CellContext<TData>) => (
          <div className="flex justify-end items-center gap-1">
            {actions && <>{actions(row.original as TData)}</>}
            {onEdit && (
              <Button
                variant="ghost"
                size="sm"
                className="size-7 p-0 text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors"
                onClick={(e) => {
                  e.stopPropagation();
                  onEdit(row.original as TData);
                }}
                aria-label={t("data_table.edit")}
                title={t("data_table.edit")}
              >
                <Edit className="size-3.5" />
              </Button>
            )}
            {onDelete && (
              <Button
                variant="ghost"
                size="sm"
                className="size-7 p-0 text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
                onClick={(e) => {
                  e.stopPropagation();
                  const id = (row.original as { id?: string | number }).id;
                  if (id) handleDeleteClick(id);
                }}
                aria-label={t("data_table.delete")}
                title={t("data_table.delete")}
              >
                <Trash2 className="size-3.5" />
              </Button>
            )}
          </div>
        ),
      },
    ];
  }, [tableColumns, onEdit, onDelete, actions, t, handleDeleteClick]);

  const [columnVisibility, setColumnVisibility] = useState({});
  const [overrideOrder, setOverrideOrder] = useState<string[] | null>(null);

  // One-time cleanup of corrupted legacy storage keys
  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const keysToRemove: string[] = [];
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith("data_table_order_")) {
          keysToRemove.push(key);
        }
      }
      keysToRemove.forEach((k) => localStorage.removeItem(k));
    } catch {
      // Ignore storage errors
    }
  }, []);

  // Stable key for localStorage persistence with updated v2 prefix
  const resolvedStorageKey = useMemo(() => {
    const keyPrefix = "dt_col_order_v2";
    if (storageKey) return `${keyPrefix}_${storageKey}`;
    if (tableId) return `${keyPrefix}_${tableId}`;

    const cleanPath =
      typeof window !== "undefined"
        ? window.location.pathname.replace(/^\/(?:es|en)(?=\/|$)/, "") || "root"
        : "default";

    const colHash = columns
      .map(getColumnDefId)
      .filter(Boolean)
      .slice(0, 10)
      .join("-");

    return `${keyPrefix}_${cleanPath}_${colHash}`;
  }, [storageKey, tableId, columns]);

  // Extract available data column IDs (excluding internal 'select' and 'actions')
  const availableContentColumnIds = useMemo(() => {
    return finalColumns
      .map(getColumnDefId)
      .filter((id) => Boolean(id) && id !== "select" && id !== "actions");
  }, [finalColumns]);

  const getSnapshot = useCallback(() => {
    if (!enableColumnOrdering || typeof window === "undefined") return null;
    try {
      return localStorage.getItem(resolvedStorageKey);
    } catch {
      return null;
    }
  }, [resolvedStorageKey, enableColumnOrdering]);

  const getServerSnapshot = useCallback(() => null, []);

  const storedRaw = useSyncExternalStore(
    subscribeToStorage,
    getSnapshot,
    getServerSnapshot,
  );

  const activeContentOrder = useMemo(() => {
    if (overrideOrder !== null) {
      return overrideOrder;
    }
    if (!storedRaw) {
      return [];
    }
    try {
      const parsed = JSON.parse(storedRaw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        const validSaved = Array.from(
          new Set(
            parsed.filter((id: string) =>
              availableContentColumnIds.includes(id),
            ),
          ),
        );
        const missing = availableContentColumnIds.filter(
          (id: string) => !validSaved.includes(id),
        );

        // Sanity check: if validSaved only contains timestamp columns while there are other content columns,
        // it means corrupted legacy data was stored; fall back to default order
        const nonTimestampContent = availableContentColumnIds.filter(
          (id) => id !== "updated_at" && id !== "created_at",
        );
        const savedNonTimestamp = validSaved.filter(
          (id) => id !== "updated_at" && id !== "created_at",
        );
        if (nonTimestampContent.length > 0 && savedNonTimestamp.length === 0) {
          return [];
        }

        return [...validSaved, ...missing];
      }
    } catch (e) {
      console.warn("Failed to parse column order from localStorage:", e);
    }
    return [];
  }, [overrideOrder, storedRaw, availableContentColumnIds]);

  const fullColumnOrder = useMemo(() => {
    if (!activeContentOrder || activeContentOrder.length === 0) {
      return [];
    }
    const hasSelect = finalColumns.some((c) => c.id === "select");
    const hasActions = finalColumns.some((c) => c.id === "actions");
    const uniqueContentOrder = Array.from(new Set(activeContentOrder));
    return [
      ...(hasSelect ? ["select"] : []),
      ...uniqueContentOrder,
      ...(hasActions ? ["actions"] : []),
    ];
  }, [activeContentOrder, finalColumns]);

  const handleColumnOrderChange = useCallback(
    (newContentIds: string[]) => {
      setOverrideOrder(newContentIds);
      const hasSelect = finalColumns.some((c) => c.id === "select");
      const hasActions = finalColumns.some((c) => c.id === "actions");
      onColumnOrderChange?.([
        ...(hasSelect ? ["select"] : []),
        ...newContentIds,
        ...(hasActions ? ["actions"] : []),
      ]);

      if (typeof window !== "undefined") {
        try {
          localStorage.setItem(
            resolvedStorageKey,
            JSON.stringify(newContentIds),
          );
        } catch (err) {
          console.warn("Failed to save column order to localStorage:", err);
        }
      }
    },
    [finalColumns, onColumnOrderChange, resolvedStorageKey],
  );

  const handleResetColumnOrder = useCallback(() => {
    setOverrideOrder([]);
    onColumnOrderChange?.([]);

    if (typeof window !== "undefined") {
      try {
        localStorage.removeItem(resolvedStorageKey);
      } catch (err) {
        console.warn("Failed to reset column order in localStorage:", err);
      }
    }
  }, [onColumnOrderChange, resolvedStorageKey]);

  const isCustomOrdered = useMemo(() => {
    if (!activeContentOrder || activeContentOrder.length === 0) return false;
    if (activeContentOrder.length !== availableContentColumnIds.length)
      return true;
    return activeContentOrder.some(
      (id, idx) => id !== availableContentColumnIds[idx],
    );
  }, [activeContentOrder, availableContentColumnIds]);

  // Stable key for column sizing localStorage persistence
  const resolvedSizingStorageKey = useMemo(() => {
    const keyPrefix = "dt_col_sizing_v1";
    if (storageKey) return `${keyPrefix}_${storageKey}`;
    if (tableId) return `${keyPrefix}_${tableId}`;

    const cleanPath =
      typeof window !== "undefined"
        ? window.location.pathname.replace(/^\/(?:es|en)(?=\/|$)/, "") || "root"
        : "default";

    const colHash = columns
      .map(getColumnDefId)
      .filter(Boolean)
      .slice(0, 10)
      .join("-");

    return `${keyPrefix}_${cleanPath}_${colHash}`;
  }, [storageKey, tableId, columns]);

  const [overrideColumnSizing, setOverrideColumnSizing] =
    useState<ColumnSizingState | null>(null);

  const getSizingSnapshot = useCallback(() => {
    if (!enableColumnSizing || typeof window === "undefined") return null;
    try {
      return localStorage.getItem(resolvedSizingStorageKey);
    } catch {
      return null;
    }
  }, [resolvedSizingStorageKey, enableColumnSizing]);

  const storedSizingRaw = useSyncExternalStore(
    subscribeToStorage,
    getSizingSnapshot,
    getServerSnapshot,
  );

  const columnSizing = useMemo<ColumnSizingState>(() => {
    if (overrideColumnSizing !== null) {
      return overrideColumnSizing;
    }
    if (!storedSizingRaw) {
      return {};
    }
    try {
      const parsed = JSON.parse(storedSizingRaw);
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
        return parsed as ColumnSizingState;
      }
    } catch (e) {
      console.warn("Failed to parse column sizing from localStorage:", e);
    }
    return {};
  }, [overrideColumnSizing, storedSizingRaw]);

  const handleColumnSizingChange = useCallback(
    (updaterOrValue: Updater<ColumnSizingState>) => {
      const nextSizing =
        typeof updaterOrValue === "function"
          ? updaterOrValue(columnSizing)
          : updaterOrValue;

      setOverrideColumnSizing(nextSizing);
      onColumnSizingChange?.(nextSizing);

      if (typeof window !== "undefined") {
        try {
          localStorage.setItem(
            resolvedSizingStorageKey,
            JSON.stringify(nextSizing),
          );
        } catch (err) {
          console.warn("Failed to save column sizing to localStorage:", err);
        }
      }
    },
    [columnSizing, onColumnSizingChange, resolvedSizingStorageKey],
  );

  const handleResetColumnSizing = useCallback(() => {
    setOverrideColumnSizing({});
    onColumnSizingChange?.({});

    if (typeof window !== "undefined") {
      try {
        localStorage.removeItem(resolvedSizingStorageKey);
      } catch (err) {
        console.warn("Failed to reset column sizing in localStorage:", err);
      }
    }
  }, [onColumnSizingChange, resolvedSizingStorageKey]);

  const isCustomSized = useMemo(() => {
    return Object.keys(columnSizing).length > 0;
  }, [columnSizing]);

  const features = tableFeatures({
    ...stockFeatures,
    sortedRowModel: createSortedRowModel(),
    paginatedRowModel: createPaginatedRowModel(),
  });

  const table = useTable({
    features,
    columns: finalColumns,
    data: data,
    defaultColumn: {
      minSize: 40,
      maxSize: 800,
    },
    enableColumnResizing: enableColumnSizing,
    columnResizeMode,
    onColumnSizingChange: handleColumnSizingChange,
    onSortingChange: setSorting,
    onRowSelectionChange: setRowSelection,
    onPaginationChange: setInternalPagination,
    onColumnVisibilityChange: setColumnVisibility,
    onColumnOrderChange: (updater) => {
      const next =
        typeof updater === "function" ? updater(fullColumnOrder) : updater;
      const contentOnly = next.filter(
        (id) => id !== "select" && id !== "actions",
      );
      setOverrideOrder(contentOnly);
      onColumnOrderChange?.(next);
    },
    enableSortingRemoval: false,
    state: {
      sorting,
      rowSelection,
      columnVisibility,
      columnOrder: fullColumnOrder,
      columnSizing,
      pagination: pagination
        ? { pageIndex: pagination.page - 1, pageSize: pagination.pageSize }
        : internalPagination,
    },
    manualPagination: !!pagination,
    rowCount: pagination ? pagination.total : undefined,
    pageCount: pagination
      ? Math.ceil(pagination.total / pagination.pageSize)
      : undefined,
  });

  const onSearchChangeRef = useRef(onSearchChange);

  useEffect(() => {
    onSearchChangeRef.current = onSearchChange;
  }, [onSearchChange]);

  useEffect(() => {
    if (!onSearchChangeRef.current) return;
    if (
      externalSearchValue !== undefined &&
      searchValue === externalSearchValue
    ) {
      lastEmittedSearchRef.current = searchValue;
      return;
    }
    if (searchValue === lastEmittedSearchRef.current) return;
    const timer = setTimeout(() => {
      lastEmittedSearchRef.current = searchValue;
      onSearchChangeRef.current?.(searchValue);
    }, 400);
    return () => clearTimeout(timer);
  }, [searchValue, externalSearchValue]);

  return (
    <Card className="bg-muted/40 p-1 dark:bg-accent/40 border border-border/80 rounded-2xl shadow-2xs min-w-0 max-w-full">
      <CardContent className="p-1 min-w-0">
        <div className="min-w-0 border border-border/80 rounded-xl bg-card overflow-hidden">
          <DataTableToolbar
            searchKey={searchKey}
            searchValue={searchValue}
            onSearchChange={setSearchValue}
            searchPlaceholder={searchPlaceholder}
            filters={filters}
            onRefresh={onRefresh}
            churchValue={churchValue}
            onChangeChurch={onChangeChurch}
            onResetFilters={onResetFilters}
            enableSearch={enableSearch}
            sortOptions={sortOptions}
            sortKey={sortKey}
            sortDirection={sortDirection}
            onSortChange={onSortChange}
          >
            {enableColumnVisibility && (
              <DataTableColumnVisibility
                columns={table.getAllLeafColumns()}
                isAllColumnsVisible={table.getIsAllColumnsVisible()}
                toggleAllColumnsVisibilityHandler={table.getToggleAllColumnsVisibilityHandler()}
              />
            )}
            {enableColumnOrdering && (
              <DataTableColumnOrder
                table={table}
                onOrderChange={handleColumnOrderChange}
                onResetOrder={handleResetColumnOrder}
                isCustomOrdered={isCustomOrdered}
                onResetSizing={handleResetColumnSizing}
                isCustomSized={isCustomSized}
              />
            )}
            {toolbar}
          </DataTableToolbar>

          <div className="min-w-0 overflow-x-auto">
            <Table
              style={{
                width: enableColumnSizing
                  ? `${table.getTotalSize()}px`
                  : undefined,
                minWidth: "100%",
              }}
            >
              <TableHeader className="bg-muted/40 border-b border-border">
                {table.getHeaderGroups().map((headerGroup) => (
                  <TableRow
                    key={headerGroup.id}
                    className="hover:bg-transparent border-b border-border"
                  >
                    {headerGroup.headers.map((header) => {
                      const isSortable =
                        header.column.getCanSort() && enableSorting;
                      const isSorted = header.column.getIsSorted();

                      return (
                        <TableHead
                          key={header.id}
                          style={{
                            width: `${header.getSize()}px`,
                            minWidth: `${header.column.columnDef.minSize ?? 40}px`,
                            maxWidth:
                              header.column.columnDef.maxSize &&
                              header.column.columnDef.maxSize < 5000
                                ? `${header.column.columnDef.maxSize}px`
                                : undefined,
                            textAlign:
                              header.column.columnDef.id === "actions"
                                ? "right"
                                : "left",
                          }}
                          className="group/th relative h-10 text-xs font-semibold text-muted-foreground uppercase tracking-wider py-2 px-3 select-none"
                        >
                          {header.isPlaceholder ? null : isSortable ? (
                            <div
                              className={cn(
                                "group flex h-full cursor-pointer items-center gap-1.5 select-none transition-colors hover:text-foreground",
                                header.column.columnDef.id === "actions" &&
                                  "justify-end",
                                isSorted && "text-primary font-bold",
                              )}
                              onClick={header.column.getToggleSortingHandler()}
                              onKeyDown={(e) => {
                                if (e.key === "Enter" || e.key === " ") {
                                  e.preventDefault();
                                  header.column.getToggleSortingHandler()?.(e);
                                }
                              }}
                              tabIndex={0}
                            >
                              <span>
                                {flexRender(
                                  header.column.columnDef.header,
                                  header.getContext(),
                                )}
                              </span>
                              {isSorted === "asc" ? (
                                <ChevronUpIcon
                                  className="size-3.5 shrink-0 text-primary"
                                  aria-hidden="true"
                                />
                              ) : isSorted === "desc" ? (
                                <ChevronDownIcon
                                  className="size-3.5 shrink-0 text-primary"
                                  aria-hidden="true"
                                />
                              ) : (
                                <ArrowUpDown
                                  className="size-3 shrink-0 opacity-0 group-hover:opacity-60 transition-opacity"
                                  aria-hidden="true"
                                />
                              )}
                            </div>
                          ) : (
                            flexRender(
                              header.column.columnDef.header,
                              header.getContext(),
                            )
                          )}

                          {enableColumnSizing &&
                            header.column.getCanResize() && (
                              <div
                                onDoubleClick={(e) => {
                                  e.stopPropagation();
                                  header.column.resetSize();
                                }}
                                onMouseDown={(e) => {
                                  e.stopPropagation();
                                  header.getResizeHandler()(e);
                                }}
                                onTouchStart={(e) => {
                                  e.stopPropagation();
                                  header.getResizeHandler()(e);
                                }}
                                title={t("data_table.resize_hint")}
                                className={cn(
                                  "absolute right-0 top-0 h-full w-3.5 cursor-col-resize select-none touch-none flex items-center justify-center opacity-0 group-hover/th:opacity-100 transition-opacity z-10",
                                  header.column.getIsResizing() &&
                                    "opacity-100",
                                )}
                              >
                                <div
                                  className={cn(
                                    "h-4 w-1 rounded-full bg-border transition-colors hover:bg-primary",
                                    header.column.getIsResizing() &&
                                      "bg-primary w-1 h-full rounded-none",
                                  )}
                                />
                              </div>
                            )}
                        </TableHead>
                      );
                    })}
                  </TableRow>
                ))}
              </TableHeader>

              <TableBody>
                {loading ? (
                  Array.from({ length: 7 }).map((_, rowIndex) => (
                    <TableRow
                      key={`loading-row-${rowIndex}`}
                      className="border-b border-border/60"
                    >
                      {finalColumns.map((column, colIndex) => {
                        if (column.id === "select") {
                          return (
                            <TableCell
                              key={`loading-cell-${rowIndex}-${colIndex}`}
                              className="p-3"
                              style={{ width: `${column.size ?? 32}px` }}
                            >
                              <Skeleton className="size-4 rounded" />
                            </TableCell>
                          );
                        }

                        if (column.id === "actions") {
                          return (
                            <TableCell
                              key={`loading-cell-${rowIndex}-${colIndex}`}
                              className="p-3"
                              style={{ width: `${column.size ?? 70}px` }}
                            >
                              <div className="flex justify-end gap-1">
                                <Skeleton className="size-7 rounded-md" />
                                <Skeleton className="size-7 rounded-md" />
                              </div>
                            </TableCell>
                          );
                        }

                        const widths = [
                          "w-full",
                          "w-[75%]",
                          "w-[60%]",
                          "w-[85%]",
                          "w-[70%]",
                        ];
                        const widthClass =
                          widths[(rowIndex + colIndex) % widths.length];

                        return (
                          <TableCell
                            key={`loading-cell-${rowIndex}-${colIndex}`}
                            className="p-3"
                            style={{
                              width: `${column.size ?? 150}px`,
                              minWidth: `${column.minSize ?? 40}px`,
                            }}
                          >
                            <Skeleton
                              className={`h-4 ${widthClass} rounded-sm`}
                            />
                          </TableCell>
                        );
                      })}
                    </TableRow>
                  ))
                ) : table.getRowModel().rows?.length ? (
                  table.getRowModel().rows.map((row) => (
                    <TableRow
                      key={row.id}
                      data-state={row.getIsSelected() && "selected"}
                      className={cn(
                        "border-b border-border/60 transition-colors duration-150 hover:bg-muted/50 data-[state=selected]:bg-primary/5",
                        onRowClick && "cursor-pointer",
                        isRowActive?.(row.original as TData) && "bg-primary/10 hover:bg-primary/15",
                      )}
                      onClick={() => onRowClick?.(row.original as TData)}
                    >
                      {row.getVisibleCells().map((cell) => (
                        <TableCell
                          key={cell.id}
                          className="p-3 text-sm truncate"
                          style={{
                            width: `${cell.column.getSize()}px`,
                            minWidth: `${cell.column.columnDef.minSize ?? 40}px`,
                            maxWidth:
                              cell.column.columnDef.maxSize &&
                              cell.column.columnDef.maxSize < 5000
                                ? `${cell.column.columnDef.maxSize}px`
                                : undefined,
                          }}
                        >
                          {flexRender(
                            cell.column.columnDef.cell,
                            cell.getContext(),
                          )}
                        </TableCell>
                      ))}
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell
                      colSpan={
                        table.getVisibleLeafColumns().length ||
                        finalColumns.length
                      }
                      className="py-12 text-center"
                    >
                      <div className="mx-auto flex flex-col items-center justify-center max-w-sm space-y-2">
                        <div className="flex size-12 items-center justify-center rounded-full bg-muted/60 text-muted-foreground mb-1">
                          <Inbox className="size-6" />
                        </div>
                        <h4 className="text-sm font-semibold text-foreground">
                          {emptyMessage || t("data_table.no_results")}
                        </h4>
                        <p className="text-xs text-muted-foreground leading-relaxed">
                          {t("data_table.no_results_desc")}
                        </p>
                      </div>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>

          <DataTablePagination table={table} pagination={pagination} />

          <DataTableDeleteDialog
            open={deleteDialogOpen}
            onOpenChange={handleCancelDelete}
            onConfirm={handleConfirmDelete}
            title={deleteConfirmTitle}
            description={deleteConfirmDescription}
            confirmButtonText={deleteConfirmButtonText}
            cancelButtonText={deleteCancelButtonText}
          />
        </div>
      </CardContent>
    </Card>
  );
}
