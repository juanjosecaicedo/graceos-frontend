import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { CronStatusResponse, TriggerJobRequest, TriggerJobResponse } from "../types";

const API_BASE = "/api/cron";

export function useJobs(autoRefresh: boolean = true) {
  return useQuery<CronStatusResponse>({
    queryKey: ["cron-jobs"],
    queryFn: async () => {
      const response = await fetch(`${API_BASE}/status`);
      if (!response.ok) {
        throw new Error("Failed to fetch cron jobs");
      }
      return response.json();
    },
    // Intelligent polling: faster when jobs are active, slower when idle
    refetchInterval: (query) => {
      if (!autoRefresh) return false;

      const data = query.state.data;
      if (!data) return 10000; // Initial load: 10 seconds

      // Check if there are active jobs or jobs waiting
      const hasActiveJobs = data.queueStatus.active > 0;
      const hasWaitingJobs = data.queueStatus.waiting > 0;

      // Fast polling (3s) when there's activity
      if (hasActiveJobs || hasWaitingJobs) {
        return 3000;
      }

      // Slow polling (10s) when idle
      return 10000;
    },
    refetchOnWindowFocus: true, // Refresh when user returns to tab
    refetchIntervalInBackground: false, // Don't poll when tab is not visible
  });
}

export function useTriggerJob() {
  const queryClient = useQueryClient();

  return useMutation<TriggerJobResponse, Error, TriggerJobRequest>({
    mutationFn: async (data: TriggerJobRequest) => {
      const response = await fetch(`${API_BASE}/trigger`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to trigger job");
      }

      return response.json();
    },
    onSuccess: () => {
      // Invalidate and refetch jobs after triggering
      queryClient.invalidateQueries({ queryKey: ["cron-jobs"] });
    },
  });
}

export function useSetupJobs() {
  const queryClient = useQueryClient();

  return useMutation<any, Error, void>({
    mutationFn: async () => {
      const response = await fetch(`${API_BASE}/setup`, {
        method: "POST",
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to setup jobs");
      }

      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["cron-jobs"] });
    },
  });
}
