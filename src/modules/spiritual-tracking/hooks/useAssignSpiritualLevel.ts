import { useMutation, useQueryClient, type QueryKey } from "@tanstack/react-query";
import { useTranslation } from "@/context/i18n-context";
import { toast } from "@/lib/toast";
import { MembersApi } from "@/modules/members/api-client/members";
import type { ApiError } from "@/types/Api";
import type { SpiritualLevelFilter, SpiritualTrackingCollection, SpiritualTrackingResource } from "../types";
import { spiritualTrackingKeys } from "../types/spiritual-tracking-keys";
import { withAssignedLevel } from "../utils/assign-level";

interface AssignLevelData {
  member: SpiritualTrackingResource;
  level: SpiritualLevelFilter;
}

interface AssignLevelContext {
  previous: [QueryKey, SpiritualTrackingCollection | undefined][];
}

/** The pastoral team decides the level; the points never change it. */
export function useAssignSpiritualLevel() {
  const queryClient = useQueryClient();
  const { t } = useTranslation();

  return useMutation<unknown, ApiError, AssignLevelData, AssignLevelContext>({
    mutationFn: ({ member, level }) =>
      MembersApi.update(member.id, { spiritual_level: level === "unassigned" ? null : level }),
    onMutate: async ({ member, level }) => {
      const queryKey = spiritualTrackingKeys.lists();
      await queryClient.cancelQueries({ queryKey });
      const previous = queryClient.getQueriesData<SpiritualTrackingCollection>({ queryKey });
      queryClient.setQueriesData<SpiritualTrackingCollection>({ queryKey }, (old) => old && withAssignedLevel(old, member.id, level));
      return { previous };
    },
    onError: (error, _data, context) => {
      context?.previous.forEach(([key, data]) => queryClient.setQueryData(key, data));
      toast.error(t("spiritual_tracking_page.level_field.error"), { description: error.message });
    },
    onSuccess: (_data, { member, level }) => {
      toast.success(t("spiritual_tracking_page.level_field.success"), {
        description: `${member.attributes.full_name}: ${t(`spiritual_tracking_page.levels.${level}`)}`,
      });
      queryClient.invalidateQueries({ queryKey: ["members"] });
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: spiritualTrackingKeys.all }),
  });
}
