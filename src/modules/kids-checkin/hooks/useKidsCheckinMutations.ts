import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "@/lib/toast";
import { useTranslation } from "@/context/i18n-context";
import { ApiError } from "@/types/Api";
import { CheckoutResult, kidsCheckinApi } from "../api-client/kids-checkin";
import {
  KidAlertData, KidCheckinBatchResource, KidGuardianAlert, KidCheckinResource, KidCheckoutData, KidsCheckinSettings,
  KidsCheckinLive, StationCheckinData, UpdateKidsCheckinSettingsData, kidRoomKeys, kidsCheckinKeys,
} from "../types";

type Roster = { data: KidCheckinResource[] };

const pendingAlert = (checkinId: number, data: KidAlertData): KidGuardianAlert => ({
  id: 0, kid_checkin_id: checkinId, reason: data.reason, reason_label: "", message: data.message ?? null,
  status: "sent", status_label: "", responded_by: null, responded_at: null, created_at: new Date().toISOString(),
});
type Live = { data: KidsCheckinLive };

/** Check-in at the station, calling the parents, hand-over and approvals. */
export const useKidsCheckinMutations = () => {
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  const fail = (key: string) => (err: ApiError) => toast.error(t(key), { description: err.message });
  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: kidsCheckinKeys.all });
    queryClient.invalidateQueries({ queryKey: kidRoomKeys.all });
  };

  const checkIn = useMutation<{ data: KidCheckinBatchResource }, ApiError, StationCheckinData>({
    mutationFn: (data) => kidsCheckinApi.checkIn(data),
    onError: fail("kids_checkin.station.checkin_error"),
    onSuccess: () => { toast.success(t("kids_checkin.station.checkin_success")); refresh(); },
  });

  const sendAlert = useMutation<unknown, ApiError, { id: string; roomId: string | number; data: KidAlertData }, { previous?: Roster }>({
    mutationFn: ({ id, data }) => kidsCheckinApi.alert(id, data),
    onMutate: async ({ id, roomId, data }) => {
      const key = kidRoomKeys.roster(roomId);
      await queryClient.cancelQueries({ queryKey: key });
      const previous = queryClient.getQueryData<Roster>(key);
      const pending = pendingAlert(Number(id), data);
      queryClient.setQueryData<Roster>(key, (old) => old && {
        data: old.data.map((c) => c.id === id ? { ...c, attributes: { ...c.attributes, open_alert: pending } } : c),
      });
      return { previous };
    },
    onError: (err, { roomId }, ctx) => {
      if (ctx?.previous) queryClient.setQueryData(kidRoomKeys.roster(roomId), ctx.previous);
      fail("kids_checkin.room.alert_error")(err);
    },
    onSuccess: () => { toast.success(t("kids_checkin.room.alert_sent")); refresh(); },
  });

  const checkout = useMutation<CheckoutResult, ApiError, { id: string | number; data: KidCheckoutData }>({
    mutationFn: ({ id, data }) => kidsCheckinApi.checkout(id, data),
    onError: fail("kids_checkin.checkout.error"),
    onSuccess: (res) => {
      const pending = res.data.type === "kid-pickup-requests";
      toast.success(t(pending ? "kids_checkin.checkout.pending" : "kids_checkin.checkout.success"));
      refresh();
    },
  });

  const decide = useMutation<unknown, ApiError, { id: string; decision: "approve" | "reject"; churchId?: number }, { previous?: Live }>({
    mutationFn: ({ id, decision }) => kidsCheckinApi.decide(id, decision),
    onMutate: async ({ id, churchId }) => {
      const key = kidsCheckinKeys.live(churchId);
      await queryClient.cancelQueries({ queryKey: key });
      const previous = queryClient.getQueryData<Live>(key);
      queryClient.setQueryData<Live>(key, (old) => old && {
        data: { ...old.data, pending_pickups: old.data.pending_pickups.filter((p) => p.id !== id) },
      });
      return { previous };
    },
    onError: (err, { churchId }, ctx) => {
      if (ctx?.previous) queryClient.setQueryData(kidsCheckinKeys.live(churchId), ctx.previous);
      fail("kids_checkin.live.decide_error")(err);
    },
    onSuccess: (_res, { decision }) => {
      toast.success(t(decision === "approve" ? "kids_checkin.live.approved" : "kids_checkin.live.rejected"));
      refresh();
    },
  });

  const updateSettings = useMutation<{ data: KidsCheckinSettings }, ApiError, UpdateKidsCheckinSettingsData>({
    mutationFn: (data) => kidsCheckinApi.updateSettings(data),
    onError: fail("kids_checkin.settings.save_error"),
    onSuccess: (res) => {
      toast.success(t("kids_checkin.settings.save_success"));
      queryClient.setQueryData(kidsCheckinKeys.settings(res.data.church_id), res);
    },
  });

  return { checkIn, sendAlert, checkout, decide, updateSettings };
};
