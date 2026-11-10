import { useCreateEventMutation } from "./mutations/useCreateEventMutation";
import { useUpdateEventMutation } from "./mutations/useUpdateEventMutation";
import { useDeleteEventMutation } from "./mutations/useDeleteEventMutation";
import { useEventPlanningMutations } from "./mutations/useEventPlanningMutations";

export const useEventsMutations = () => {
  const createEvent = useCreateEventMutation();
  const updateEvent = useUpdateEventMutation();
  const deleteEvent = useDeleteEventMutation();
  const { publishPlanning, clearPlanningDrafts } = useEventPlanningMutations();

  return {
    createEvent,
    updateEvent,
    deleteEvent,
    publishPlanning,
    clearPlanningDrafts,
  };
};
