import { keepPreviousData, useQuery } from "@tanstack/react-query";
import type { ApiError } from "@/types/Api";
import { MemberProfileApi } from "../api-client/member-profile";
import { memberProfileKeys } from "../types/member-profile-keys";
import type { MemberActivityFilters, MemberActivityResponse, MemberSummaryResponse } from "../types/profile";

export const useMemberSummary = (memberId: string) =>
  useQuery<MemberSummaryResponse, ApiError>({
    queryKey: memberProfileKeys.summary(memberId),
    queryFn: () => MemberProfileApi.getSummary(memberId),
  });

export const useMemberActivity = (memberId: string, filters: MemberActivityFilters) =>
  useQuery<MemberActivityResponse, ApiError>({
    queryKey: memberProfileKeys.activity(memberId, filters),
    queryFn: () => MemberProfileApi.getActivity(memberId, filters),
    placeholderData: keepPreviousData,
  });
