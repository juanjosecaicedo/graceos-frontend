import { useQuery, UseQueryOptions } from "@tanstack/react-query"
import { ApiError } from "@/types/Api"
import { EmployeesApi } from "@/modules/employees/api-client/employees"
import {
  EmployeeResource,
  EmployeesCollection,
  EmployeeFilters,
} from "@/modules/employees/types"

export const useEmployees = (
  filters: EmployeeFilters,
  options?: Omit<UseQueryOptions<EmployeesCollection, ApiError>, "queryKey">
) =>
  useQuery({
    queryKey: ["employees", "index", filters],
    queryFn: () => EmployeesApi.index(filters),
    ...options,
  })

export const useEmployee = (
  id: string | number,
  options?: Omit<UseQueryOptions<EmployeeResource, ApiError>, "queryKey">
) =>
  useQuery({
    queryKey: ["employees", "show", id],
    queryFn: () => EmployeesApi.getById(id),
    enabled: !!id,
    ...options,
  })
