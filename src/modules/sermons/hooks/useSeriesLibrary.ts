import { useTableUrlState } from "@/hooks/use-table-url-state";
import { useSeriesList } from "./useSeries";

const SCHEMA = {} as const;

/** Series de la página que indica la URL. */
export function useSeriesLibrary(enabled = true) {
  const { page, setPage } = useTableUrlState({ schema: SCHEMA });
  const query = useSeriesList({ page, per_page: 15 }, enabled);

  return { query, setPage, isEmpty: query.data?.meta.total === 0 };
}
