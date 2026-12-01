export type SortDirection = "asc" | "desc";
export type SortMode = "split" | "spatie";

export interface DateRangeUrlValue {
  from?: string;
  to?: string;
}

export type FilterFieldDefinition =
  | {
      type: "string";
      defaultValue?: string;
      allowedValues?: readonly string[];
    }
  | {
      type: "multi";
      defaultValue?: readonly string[];
      allowedValues?: readonly string[];
    }
  | {
      type: "number";
      defaultValue?: number;
    }
  | {
      type: "date-range";
      fromKey?: string;
      toKey?: string;
    };

export type TableUrlSchema = Record<string, FilterFieldDefinition>;

export type InferFilterValue<TDef extends FilterFieldDefinition> =
  TDef["type"] extends "string"
    ? string
    : TDef["type"] extends "multi"
      ? string[]
      : TDef["type"] extends "number"
        ? number | undefined
        : DateRangeUrlValue | undefined;

export type ParsedSchemaFilters<TSchema extends TableUrlSchema> = {
  [K in keyof TSchema]: InferFilterValue<TSchema[K]>;
};

export interface UseTableUrlStateOptions<TSchema extends TableUrlSchema> {
  schema: TSchema;
  defaultPage?: number;
  defaultPageSize?: number;
  allowedPageSizes?: readonly number[];
  defaultSortKey?: string;
  defaultSortDirection?: SortDirection;
  sortMode?: SortMode;
}

export interface TableUrlState<TSchema extends TableUrlSchema> {
  search: string;
  page: number;
  perPage: number;
  sortKey: string;
  sortDirection: SortDirection;
  filters: ParsedSchemaFilters<TSchema>;
  hasActiveFilters: boolean;
}

export interface UseTableUrlStateReturn<TSchema extends TableUrlSchema>
  extends TableUrlState<TSchema> {
  setSearch: (value: string) => void;
  setFilter: <K extends keyof TSchema>(
    key: K,
    value: ParsedSchemaFilters<TSchema>[K],
  ) => void;
  setFilters: (partial: Partial<ParsedSchemaFilters<TSchema>>) => void;
  setSort: (key: string, direction: SortDirection) => void;
  setPage: (page: number) => void;
  setPageSize: (perPage: number) => void;
  resetFilters: (overrides?: Partial<ParsedSchemaFilters<TSchema>>) => void;
}
