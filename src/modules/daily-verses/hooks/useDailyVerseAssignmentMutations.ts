import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "@/lib/toast";
import { dailyVerseAssignmentsApi } from "../api-client/assignments";
import { dailyVerseKeys } from "../types/daily-verse-keys";
import type {
  CreateDailyVerseAssignmentInput,
  UpdateDailyVerseAssignmentInput,
} from "../types";

export function useDailyVerseAssignmentMutations() {
  const queryClient = useQueryClient();

  const invalidateAll = (id?: string | number) => {
    queryClient.invalidateQueries({ queryKey: dailyVerseKeys.assignments() });
    if (id !== undefined) {
      queryClient.invalidateQueries({ queryKey: dailyVerseKeys.assignmentDetail(id) });
    }
    queryClient.invalidateQueries({ queryKey: ["daily-verses", "stats"] });
  };

  const onError = (error: Error) => {
    toast.error(error.message, { position: "top-right" });
  };

  const create = useMutation({
    mutationFn: (payload: CreateDailyVerseAssignmentInput) =>
      dailyVerseAssignmentsApi.create(payload),
    onSuccess: (res) => {
      invalidateAll();
      if (res.message) toast.success(res.message, { position: "top-right" });
    },
    onError,
  });

  const update = useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: string | number;
      data: UpdateDailyVerseAssignmentInput;
    }) => dailyVerseAssignmentsApi.update(id, data),
    onSuccess: (res, vars) => {
      invalidateAll(vars.id);
      if (res.message) toast.success(res.message, { position: "top-right" });
    },
    onError,
  });

  const notify = useMutation({
    mutationFn: (id: string | number) =>
      dailyVerseAssignmentsApi.action(id, "notify"),
    onSuccess: (res, id) => {
      invalidateAll(id);
      if (res.message) toast.success(res.message, { position: "top-right" });
    },
    onError,
  });

  const reassign = useMutation({
    mutationFn: ({
      id,
      member_id,
      reason,
      notify_immediately,
    }: {
      id: string | number;
      member_id: number;
      reason?: string;
      notify_immediately?: boolean;
    }) =>
      dailyVerseAssignmentsApi.action(id, "reassign", {
        member_id,
        reason,
        notify_immediately,
      }),
    onSuccess: (res, vars) => {
      invalidateAll(vars.id);
      if (res.message) toast.success(res.message, { position: "top-right" });
    },
    onError,
  });

  const cancel = useMutation({
    mutationFn: ({ id, reason }: { id: string | number; reason?: string }) =>
      dailyVerseAssignmentsApi.action(id, "cancel", { reason }),
    onSuccess: (res, vars) => {
      invalidateAll(vars.id);
      if (res.message) toast.success(res.message, { position: "top-right" });
    },
    onError,
  });

  const approve = useMutation({
    mutationFn: ({ id, reason }: { id: string | number; reason?: string }) =>
      dailyVerseAssignmentsApi.action(id, "approve", { reason }),
    onSuccess: (res, vars) => {
      invalidateAll(vars.id);
      if (res.message) toast.success(res.message, { position: "top-right" });
    },
    onError,
  });

  const requestChanges = useMutation({
    mutationFn: ({ id, reason }: { id: string | number; reason: string }) =>
      dailyVerseAssignmentsApi.action(id, "request-changes", { reason }),
    onSuccess: (res, vars) => {
      invalidateAll(vars.id);
      if (res.message) toast.success(res.message, { position: "top-right" });
    },
    onError,
  });

  const publish = useMutation({
    mutationFn: (id: string | number) =>
      dailyVerseAssignmentsApi.action(id, "publish"),
    onSuccess: (res, id) => {
      invalidateAll(id);
      if (res.message) toast.success(res.message, { position: "top-right" });
    },
    onError,
  });

  const resendLink = useMutation({
    mutationFn: (id: string | number) =>
      dailyVerseAssignmentsApi.action(id, "resend-link"),
    onSuccess: (res, id) => {
      invalidateAll(id);
      if (res.message) toast.success(res.message, { position: "top-right" });
    },
    onError,
  });

  return {
    create,
    update,
    notify,
    resendLink,
    reassign,
    cancel,
    approve,
    requestChanges,
    publish,
  };
}

