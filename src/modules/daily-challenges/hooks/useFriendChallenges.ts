import { useQuery } from "@tanstack/react-query";
import { friendChallengesApi } from "../api-client/friend-challenges";
import { dailyChallengeKeys } from "../types";

/** Friend challenges with the panel's counters, optionally by stage. */
export const useFriendChallenges = (stage: string) =>
  useQuery({
    queryKey: dailyChallengeKeys.friendList(stage),
    queryFn: () => friendChallengesApi.list(stage),
  });

/** Names members reported, waiting for review. */
export const useFriendReports = () =>
  useQuery({
    queryKey: dailyChallengeKeys.friendReports(),
    queryFn: () => friendChallengesApi.reports(),
  });
