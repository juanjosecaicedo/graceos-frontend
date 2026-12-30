import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "@/context/i18n-context";
import { toast } from "@/lib/toast";
import type { ApiError } from "@/types/Api";
import { attendancesApi } from "../api-client/attendances";
import type { AttendanceResource, ScanQrAttendanceData } from "../types";
import { attendanceKeys } from "../types/attendance-keys";
import type { GatheringRef, RosterResponse, SaveRosterData, SaveRosterResponse } from "../types/gatherings";
import { refKey } from "../utils/gatherings";

export function useRosterMutations(ref: GatheringRef) {
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  const rosterKey = attendanceKeys.roster(refKey(ref));

  const setPresent = (changes: Map<number, boolean>) =>
    queryClient.setQueryData<RosterResponse>(rosterKey, (old) => old && {
      data: {
        ...old.data,
        attributes: {
          ...old.data.attributes,
          people: old.data.attributes.people.map((person) => ({ ...person, present: changes.get(person.id) ?? person.present })),
        },
      },
    });

  const save = useMutation<SaveRosterResponse, ApiError, SaveRosterData, { previous?: RosterResponse }>({
    mutationFn: (data) => attendancesApi.saveRoster(data),
    onMutate: async ({ present, absent }) => {
      await queryClient.cancelQueries({ queryKey: rosterKey });
      const previous = queryClient.getQueryData<RosterResponse>(rosterKey);
      setPresent(new Map([...present.map((id) => [id, true] as const), ...absent.map((id) => [id, false] as const)]));
      return { previous };
    },
    onError: (error, _data, context) => {
      if (context?.previous) queryClient.setQueryData(rosterKey, context.previous);
      toast.error(t("attendances.take.save_error"), { description: error.message });
    },
    onSuccess: ({ message }) => {
      toast.success(message);
      queryClient.invalidateQueries({ queryKey: attendanceKeys.all });
    },
  });

  // Los resultados se muestran en la ventana del escáner, no como aviso.
  const scan = useMutation<{ data: AttendanceResource }, ApiError, ScanQrAttendanceData>({
    mutationFn: (data) => attendancesApi.scanQr(data),
    onSuccess: ({ data }) => {
      setPresent(new Map([[data.attributes.member_id, true]]));
      queryClient.invalidateQueries({ queryKey: attendanceKeys.all });
    },
  });

  return { save, scan };
}
