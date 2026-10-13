import '@tanstack/react-table'
import type {
  StockFeatures,
  RowData,
  ColumnDef as CoreColumnDef,
  Column as CoreColumn,
  CellContext as CoreCellContext,
  HeaderContext as CoreHeaderContext,
  Row as CoreRow,
  Table as CoreTable,
  TableState,
} from '@tanstack/table-core'

declare module '@tanstack/react-table' {
  export type ColumnDef<TData extends RowData = RowData, TValue = unknown> = CoreColumnDef<
    StockFeatures,
    TData,
    TValue
  >
  export type Column<TData extends RowData = RowData, TValue = unknown> = CoreColumn<
    StockFeatures,
    TData,
    TValue
  >
  export type CellContext<TData extends RowData = RowData, TValue = unknown> = CoreCellContext<
    StockFeatures,
    TData,
    TValue
  >
  export type HeaderContext<TData extends RowData = RowData, TValue = unknown> = CoreHeaderContext<
    StockFeatures,
    TData,
    TValue
  >
  export type Row<TData extends RowData = RowData> = CoreRow<
    StockFeatures,
    TData
  >
  export type Table<TData extends RowData = RowData> = CoreTable<
    StockFeatures,
    TData
  > & {
    state: TableState<StockFeatures>
    getState?: () => TableState<StockFeatures>
  }
}
