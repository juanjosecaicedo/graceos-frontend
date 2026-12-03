import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "@/lib/toast";
import { useTranslation } from "@/context/i18n-context";
import { ApiError } from "@/types/Api";
import { sermonsApi } from "../api-client/sermons";
import { CreateSermonData, SermonFilters, SermonResource, UpdateSermonData, sermonKeys } from "../types";

export const useSermons = (filters: SermonFilters = {}) =>
  useQuery({ queryKey: sermonKeys.list(filters), queryFn: () => sermonsApi.index(filters), staleTime: 120000 });

export const useSermon = (id: string | number | undefined) =>
  useQuery({ queryKey: sermonKeys.detail(id ?? ""), queryFn: () => sermonsApi.get(id!), enabled: Boolean(id), staleTime: 120000 });

export const useSermonSeries = () =>
  useQuery({ queryKey: sermonKeys.series(), queryFn: () => sermonsApi.getSeries(), staleTime: 300000 });

export const useSermonsMutations = () => {
  const qc = useQueryClient();
  const { t } = useTranslation();
  const invalidate = (id?: string | number) => {
    if (id !== undefined) qc.invalidateQueries({ queryKey: sermonKeys.detail(id) });
    qc.invalidateQueries({ queryKey: sermonKeys.lists() });
  };

  const create = useMutation<{ data: SermonResource }, ApiError, CreateSermonData>({
    mutationFn: (d) => sermonsApi.create(d),
    onError: (e) => toast.error(t("sermons.messages.create_error"), { description: e.message }),
    onSuccess: () => { toast.success(t("sermons.messages.create_success")); invalidate(); },
  });
  const update = useMutation<{ data: SermonResource }, ApiError, { id: string | number } & UpdateSermonData>({
    mutationFn: ({ id, ...d }) => sermonsApi.update(id, d),
    onError: (e) => toast.error(t("sermons.messages.update_error"), { description: e.message }),
    onSuccess: (_r, v) => { toast.success(t("sermons.messages.update_success")); invalidate(v.id); },
  });
  const destroy = useMutation<void, ApiError, string | number>({
    mutationFn: (id) => sermonsApi.delete(id),
    onError: (e) => toast.error(t("sermons.messages.delete_error"), { description: e.message }),
    onSuccess: () => { toast.success(t("sermons.messages.delete_success")); invalidate(); },
  });

  return { create, update, destroy };
};
