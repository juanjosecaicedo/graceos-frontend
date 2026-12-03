import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "@/lib/toast";
import { useTranslation } from "@/context/i18n-context";
import { ApiError } from "@/types/Api";
import { pastoralVisitsApi } from "../api-client/pastoral-visits";
import {
  CompletePastoralVisitData, CreatePastoralVisitData, PastoralVisitFilters,
  PastoralVisitResource, pastoralVisitKeys,
} from "../types";

export const usePastoralVisits = (filters: PastoralVisitFilters = {}) =>
  useQuery({ queryKey: pastoralVisitKeys.list(filters), queryFn: () => pastoralVisitsApi.index(filters), staleTime: 60000 });

export const usePastoralVisitsMutations = () => {
  const qc = useQueryClient();
  const { t } = useTranslation();
  const invalidate = () => qc.invalidateQueries({ queryKey: pastoralVisitKeys.lists() });

  const create = useMutation<{ data: PastoralVisitResource }, ApiError, CreatePastoralVisitData>({
    mutationFn: (d) => pastoralVisitsApi.create(d),
    onError: (e) => toast.error(t("pastoral_visits.messages.create_error"), { description: e.message }),
    onSuccess: () => { toast.success(t("pastoral_visits.messages.create_success")); invalidate(); },
  });
  const complete = useMutation<{ data: PastoralVisitResource }, ApiError, { id: string | number } & CompletePastoralVisitData>({
    mutationFn: ({ id, ...d }) => pastoralVisitsApi.complete(id, d),
    onError: (e) => toast.error(t("pastoral_visits.messages.complete_error"), { description: e.message }),
    onSuccess: () => { toast.success(t("pastoral_visits.messages.complete_success")); invalidate(); },
  });
  const destroy = useMutation<void, ApiError, string | number>({
    mutationFn: (id) => pastoralVisitsApi.delete(id),
    onError: (e) => toast.error(t("pastoral_visits.messages.delete_error"), { description: e.message }),
    onSuccess: () => { toast.success(t("pastoral_visits.messages.delete_success")); invalidate(); },
  });

  return { create, complete, destroy };
};
