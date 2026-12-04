import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "@/lib/toast";
import { useTranslation } from "@/context/i18n-context";
import { ApiError } from "@/types/Api";
import { aiApi } from "../api-client/ai";
import { AiConnectionTestResult, AiSettings, UpdateAiSettingsData, aiKeys } from "../types";

export function useAiSettingsMutations() {
  const queryClient = useQueryClient();
  const { t } = useTranslation();

  const save = useMutation<{ data: AiSettings }, ApiError, UpdateAiSettingsData>({
    mutationFn: (data) => aiApi.updateSettings(data),
    onSuccess: (res) => {
      queryClient.setQueryData(aiKeys.settings(), res);
      queryClient.invalidateQueries({ queryKey: aiKeys.status() });
      toast.success(t("settings.messages.save_success"), { description: t("ai.settings.saved") });
    },
    onError: (e) => toast.error(t("settings.messages.save_error"), { description: e.message }),
  });

  const test = useMutation<AiConnectionTestResult, ApiError>({
    mutationFn: () => aiApi.testConnection(),
    onSuccess: (res) =>
      toast.success(t("ai.settings.test_success"), {
        description: t("ai.settings.test_success_detail", {
          model: res.data.model ?? "—",
          ms: res.data.latency_ms,
        }),
      }),
    onError: (e) => toast.error(t("ai.settings.test_error"), { description: e.message }),
  });

  return { save, test };
}
