import { useQuery, UseQueryOptions } from "@tanstack/react-query";
import { FinancesApi } from "../api-client/finances";
import { StatisticsResponse } from "../types";

export const useFinancesStatistics = (
  options?: Omit<UseQueryOptions<StatisticsResponse, Error>, "queryKey">
) => {
  return useQuery({
    queryKey: ["finances", "statistics"],
    queryFn: () => FinancesApi.getStatistics(),
    meta: {
      tags: ["finances"],
      errorMessage: "Error al obtener las estadísticas",
    },
    ...options,
  });
};
