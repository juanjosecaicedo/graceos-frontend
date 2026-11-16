import { useQuery } from "@tanstack/react-query";
import { MembersApi } from "@/modules/members/api-client/members";

export const useMemberFamily = (memberId: string | number) => {
  return useQuery({
    queryKey: ["members", memberId, "family"],
    queryFn: () => MembersApi.getFamilyAndPreferences(memberId),
    enabled: Boolean(memberId),
    staleTime: 1000 * 60 * 2,
  });
};
