"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "@/lib/toast";
import { useTranslation } from "@/context/i18n-context";
import { worshipSettingsApi } from "../api-client";
import {
  StoreWorshipOrganizerPayload,
  WorshipOrganizerResource,
  WorshipTeamResource,
  worshipKeys,
} from "../types";
import { optimisticRemoveById } from "./optimistic-remove";
import { useWorshipPositionMutations } from "./useWorshipPositionMutations";

export function useWorshipSettingsMutations(churchId: number) {
  const qc = useQueryClient();
  const { t } = useTranslation();
  const onErr = (e: Error) => toast.error(e.message, { position: "top-right" });
  const positions = useWorshipPositionMutations(churchId);

  const invalidateTeams = () => {
    qc.invalidateQueries({ queryKey: worshipKeys.teams(churchId) });
    qc.invalidateQueries({ queryKey: worshipKeys.availableTeams(churchId) });
    qc.invalidateQueries({ queryKey: worshipKeys.planAvailabilityAll() });
  };

  const addTeam = useMutation({
    mutationFn: (team_id: number) => worshipSettingsApi.addTeam(churchId, team_id),
    onSuccess: () => {
      invalidateTeams();
      toast.success(t("worship.toasts.team_added"), { position: "top-right" });
    },
    onError: onErr,
  });

  const removeTeam = useMutation({
    mutationFn: (id: string | number) => worshipSettingsApi.removeTeam(id),
    onMutate: (id) =>
      optimisticRemoveById<WorshipTeamResource>(qc, worshipKeys.teams(churchId), id),
    onSuccess: () => {
      invalidateTeams();
      toast.success(t("worship.toasts.team_removed"), { position: "top-right" });
    },
    onError: (e: Error, _id, ctx) => {
      if (ctx?.prev) qc.setQueryData(worshipKeys.teams(churchId), ctx.prev);
      onErr(e);
    },
  });

  const addOrganizer = useMutation({
    mutationFn: (payload: StoreWorshipOrganizerPayload) =>
      worshipSettingsApi.addOrganizer({ ...payload, church_id: churchId }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: worshipKeys.organizers(churchId) });
      toast.success(t("worship.toasts.organizer_added"), { position: "top-right" });
    },
    onError: onErr,
  });

  const removeOrganizer = useMutation({
    mutationFn: (id: string | number) => worshipSettingsApi.removeOrganizer(id),
    onMutate: (id) =>
      optimisticRemoveById<WorshipOrganizerResource>(qc, worshipKeys.organizers(churchId), id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: worshipKeys.organizers(churchId) });
      toast.success(t("worship.toasts.organizer_removed"), { position: "top-right" });
    },
    onError: (e: Error, _id, ctx) => {
      if (ctx?.prev) qc.setQueryData(worshipKeys.organizers(churchId), ctx.prev);
      onErr(e);
    },
  });

  return { addTeam, removeTeam, ...positions, addOrganizer, removeOrganizer };
}
