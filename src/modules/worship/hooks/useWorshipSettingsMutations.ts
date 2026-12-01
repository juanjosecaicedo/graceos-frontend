"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useTranslation } from "@/context/i18n-context";
import { worshipSettingsApi } from "../api-client";
import {
  SaveWorshipPositionPayload,
  StoreWorshipOrganizerPayload,
  worshipKeys,
} from "../types";

export function useWorshipSettingsMutations(churchId: number) {
  const qc = useQueryClient();
  const { t } = useTranslation();

  const addTeam = useMutation({
    mutationFn: (team_id: number) => worshipSettingsApi.addTeam(churchId, team_id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: worshipKeys.teams(churchId) });
      qc.invalidateQueries({ queryKey: worshipKeys.availableTeams(churchId) });
      toast.success(t("worship.toasts.team_added"), { position: "top-right" });
    },
    onError: (e: Error) => toast.error(e.message, { position: "top-right" }),
  });

  const removeTeam = useMutation({
    mutationFn: (id: string | number) => worshipSettingsApi.removeTeam(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: worshipKeys.teams(churchId) });
      qc.invalidateQueries({ queryKey: worshipKeys.availableTeams(churchId) });
      toast.success(t("worship.toasts.team_removed"), { position: "top-right" });
    },
    onError: (e: Error) => toast.error(e.message, { position: "top-right" }),
  });

  const createPosition = useMutation({
    mutationFn: (payload: SaveWorshipPositionPayload) =>
      worshipSettingsApi.createPosition({ ...payload, church_id: churchId }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: worshipKeys.positions(churchId) });
      toast.success(t("worship.toasts.position_saved"), { position: "top-right" });
    },
    onError: (e: Error) => toast.error(e.message, { position: "top-right" }),
  });

  const updatePosition = useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string | number;
      payload: Partial<SaveWorshipPositionPayload>;
    }) => worshipSettingsApi.updatePosition(id, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: worshipKeys.positions(churchId) });
      toast.success(t("worship.toasts.position_saved"), { position: "top-right" });
    },
    onError: (e: Error) => toast.error(e.message, { position: "top-right" }),
  });

  const deletePosition = useMutation({
    mutationFn: (id: string | number) => worshipSettingsApi.deletePosition(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: worshipKeys.positions(churchId) });
      toast.success(t("worship.toasts.position_deleted"), { position: "top-right" });
    },
    onError: (e: Error) => toast.error(e.message, { position: "top-right" }),
  });

  const addOrganizer = useMutation({
    mutationFn: (payload: StoreWorshipOrganizerPayload) =>
      worshipSettingsApi.addOrganizer({ ...payload, church_id: churchId }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: worshipKeys.organizers(churchId) });
      toast.success(t("worship.toasts.organizer_added"), { position: "top-right" });
    },
    onError: (e: Error) => toast.error(e.message, { position: "top-right" }),
  });

  const removeOrganizer = useMutation({
    mutationFn: (id: string | number) => worshipSettingsApi.removeOrganizer(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: worshipKeys.organizers(churchId) });
      toast.success(t("worship.toasts.organizer_removed"), { position: "top-right" });
    },
    onError: (e: Error) => toast.error(e.message, { position: "top-right" }),
  });

  return {
    addTeam,
    removeTeam,
    createPosition,
    updatePosition,
    deletePosition,
    addOrganizer,
    removeOrganizer,
  };
}
