import { useQuery } from "@tanstack/react-query";
import { MemberAvatarApi } from "@/modules/members/api-client/member-avatar";
import { avatarKeys, type AvatarPresetsCollection } from "@/modules/members/types/avatar";
import type { ApiError } from "@/types/Api";

/** The avatar pack hardly ever changes, so it is cached for the session. */
export const useAvatarPresets = (enabled = true) =>
  useQuery<AvatarPresetsCollection, ApiError>({
    queryKey: avatarKeys.presets(),
    queryFn: () => MemberAvatarApi.presets(),
    staleTime: Infinity,
    enabled,
  });
