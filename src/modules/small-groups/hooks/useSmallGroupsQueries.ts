import { useQuery } from "@tanstack/react-query";
import { smallGroupsApi } from "../api-client/small-groups";
import { SmallGroupFilters, smallGroupKeys } from "../types";

export const useSmallGroups = (filters: SmallGroupFilters = {}) => {
  return useQuery({
    queryKey: smallGroupKeys.list(filters),
    queryFn: () => smallGroupsApi.index(filters),
    staleTime: 1000 * 60 * 2,
  });
};

export const useSmallGroup = (id: string | number | undefined) => {
  return useQuery({
    queryKey: smallGroupKeys.detail(id ?? ""),
    queryFn: () => smallGroupsApi.get(id!),
    enabled: Boolean(id),
    staleTime: 1000 * 60 * 2,
  });
};

export const useSmallGroupSessions = (groupId: string | number | undefined) => {
  return useQuery({
    queryKey: smallGroupKeys.sessions(groupId ?? ""),
    queryFn: () => smallGroupsApi.getSessions(groupId!),
    enabled: Boolean(groupId),
    staleTime: 1000 * 60 * 2,
  });
};
