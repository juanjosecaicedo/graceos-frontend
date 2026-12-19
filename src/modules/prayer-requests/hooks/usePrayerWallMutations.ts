import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "@/lib/toast";
import { useTranslation } from "@/context/i18n-context";
import { ApiError } from "@/types/Api";
import { prayerWallApi } from "../api-client/prayer-wall";
import {
  PrayerEncouragementAction,
  PrayerEncouragementResource,
  PrayerEncouragementsCollection,
  PrayerWallSettings,
  UpdatePrayerWallSettingsData,
  prayerRequestKeys,
} from "../types";

type Pages = { pages: PrayerEncouragementsCollection[]; pageParams: unknown[] };
type ModerateVars = { id: string; requestId: string | number; action: PrayerEncouragementAction };

export const usePrayerWallMutations = () => {
  const queryClient = useQueryClient();
  const { t } = useTranslation();

  const updateSettings = useMutation<{ data: PrayerWallSettings }, ApiError, UpdatePrayerWallSettingsData>({
    mutationFn: (data) => prayerWallApi.updateSettings(data),
    onError: (err) => toast.error(t("prayer_requests.settings.save_error"), { description: err.message }),
    onSuccess: (res) => {
      toast.success(t("prayer_requests.settings.save_success"));
      queryClient.setQueryData(prayerRequestKeys.settings(res.data.church_id), res);
    },
  });

  const moderateEncouragement = useMutation<
    { data: PrayerEncouragementResource }, ApiError, ModerateVars, { previous?: Pages }
  >({
    mutationFn: ({ id, action }) => prayerWallApi.moderateEncouragement(id, action),
    onMutate: async ({ id, requestId, action }) => {
      const key = prayerRequestKeys.encouragements(requestId);
      await queryClient.cancelQueries({ queryKey: key });
      const previous = queryClient.getQueryData<Pages>(key);
      const status = action === "hide" ? "hidden" : "published";
      queryClient.setQueryData<Pages>(key, (old) => old && {
        ...old,
        pages: old.pages.map((page) => ({
          ...page,
          data: page.data.map((item) =>
            item.id === id ? { ...item, attributes: { ...item.attributes, status } } : item
          ),
        })),
      });
      return { previous };
    },
    onError: (err, vars, context) => {
      queryClient.setQueryData(prayerRequestKeys.encouragements(vars.requestId), context?.previous);
      toast.error(t("prayer_requests.encouragements.moderate_error"), { description: err.message });
    },
    onSuccess: (_res, vars) => {
      toast.success(t(`prayer_requests.encouragements.${vars.action}_success`));
      queryClient.invalidateQueries({ queryKey: prayerRequestKeys.detail(vars.requestId) });
      queryClient.invalidateQueries({ queryKey: prayerRequestKeys.statistics() });
      queryClient.invalidateQueries({ queryKey: prayerRequestKeys.lists() });
    },
    onSettled: (_res, _err, vars) =>
      queryClient.invalidateQueries({ queryKey: prayerRequestKeys.encouragements(vars.requestId) }),
  });

  return { updateSettings, moderateEncouragement };
};
