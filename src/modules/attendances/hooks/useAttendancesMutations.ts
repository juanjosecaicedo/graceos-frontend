import { attendancesApi } from "@/modules/attendances/api-client/attendances";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ApiError } from "@/types/Api";
import {
  AttendanceResource,
  BulkCreateData,
  CreateData,
  ScanQrAttendanceData,
  UpdateData,
} from "../types";
import { toast } from "@/lib/toast";
import { useTranslation } from "@/context/i18n-context";

export const useAttendancesMutations = () => {
  const queryClient = useQueryClient();
  const { t } = useTranslation();

  const create = useMutation<{ data: AttendanceResource }, ApiError, CreateData>({
    mutationFn: (data) => attendancesApi.create(data),
    onError: (error) => {
      toast.error(t("attendances.messages.create_error"), {
        description: error.message,
      });
    },
    onSuccess: () => {
      toast.success(t("attendances.messages.create_success"));
      queryClient.invalidateQueries({ queryKey: ["attendances"] });
    },
  });

  const bulkCreate = useMutation<{ data: AttendanceResource[] }, ApiError, BulkCreateData>({
    mutationFn: (data) => attendancesApi.bulkCreate(data),
    onError: (error) => {
      toast.error(t("attendances.messages.bulk_create_error"), {
        description: error.message,
      });
    },
    onSuccess: (_, variables) => {
      toast.success(
        t("attendances.messages.bulk_create_success", {
          count: variables.member_ids.length,
        }),
      );
      queryClient.invalidateQueries({ queryKey: ["attendances"] });
    },
  });

  const update = useMutation<{ data: AttendanceResource }, ApiError, UpdateData>({
    mutationFn: ({ id, ...data }: UpdateData) => attendancesApi.update(id, data),
    onError: (error) => {
      toast.error(t("attendances.messages.update_error"), {
        description: error.message,
      });
    },
    onSuccess: () => {
      toast.success(t("attendances.messages.update_success"));
      queryClient.invalidateQueries({ queryKey: ["attendances"] });
    },
  });

  const destroy = useMutation<void, ApiError, number | string>({
    mutationFn: (id) => attendancesApi.delete(id),
    onError: (error) => {
      toast.error(t("attendances.messages.delete_error"), {
        description: error.message,
      });
    },
    onSuccess: (_data, id) => {
      queryClient.removeQueries({ queryKey: ["attendances", id] });
      queryClient.invalidateQueries({ queryKey: ["attendances"] });
      toast.success(t("attendances.messages.delete_success"));
    },
  });

  const scanQr = useMutation<{ data: AttendanceResource; message?: string }, ApiError, ScanQrAttendanceData>({
    mutationFn: (data) => attendancesApi.scanQr(data),
    onError: (error) => { toast.error(t("attendances.messages.scan_qr_error"), { description: error.message }); },
    onSuccess: (res) => { toast.success(res.message || t("attendances.messages.scan_qr_success")); queryClient.invalidateQueries({ queryKey: ["attendances"] }); },
  });

  return {
    create,
    bulkCreate,
    update,
    destroy,
    scanQr,
    isLoading:
      create.isPending ||
      bulkCreate.isPending ||
      update.isPending ||
      destroy.isPending ||
      scanQr.isPending,
  };
};
