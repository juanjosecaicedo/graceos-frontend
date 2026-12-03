"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "@/lib/toast";
import { authKeys } from "@/lib/cache/auth-keys";
import { profileKeys } from "@/lib/cache/profile-keys";
import { useTranslation } from "@/context/i18n-context";
import type {
  ConfirmTwoFactorData,
  DisableTwoFactorData,
  RegenerateRecoveryCodesData,
} from "@/types/profile";
import { extractFirstFieldError, twoFactorApi } from "../api-client/twoFactorApi";

export { extractFirstFieldError };

export const useTwoFactorMutations = () => {
  const queryClient = useQueryClient();
  const { t } = useTranslation();

  const invalidateUserState = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: profileKeys.detail() }),
      queryClient.invalidateQueries({ queryKey: authKeys.me() }),
    ]);
  };

  const setupTwoFactor = useMutation({
    mutationFn: () => twoFactorApi.setup(),
    onError: (error: Error) => {
      toast.error(t("two_factor.messages.setup_error"), {
        position: "top-right",
        description: extractFirstFieldError(error),
      });
    },
  });

  const confirmTwoFactor = useMutation({
    mutationFn: (data: ConfirmTwoFactorData) => twoFactorApi.confirm(data),
    onSuccess: async () => {
      await invalidateUserState();
      toast.success(t("two_factor.messages.enabled_success"), { position: "top-right" });
    },
  });

  const disableTwoFactor = useMutation({
    mutationFn: (data: DisableTwoFactorData) => twoFactorApi.disable(data),
    onSuccess: async () => {
      await invalidateUserState();
      toast.success(t("two_factor.messages.disabled_success"), { position: "top-right" });
    },
  });

  const regenerateRecoveryCodes = useMutation({
    mutationFn: (data: RegenerateRecoveryCodesData) => twoFactorApi.regenerateRecoveryCodes(data),
    onSuccess: () => {
      toast.success(t("two_factor.messages.regenerated_success"), { position: "top-right" });
    },
  });

  return {
    setupTwoFactor,
    confirmTwoFactor,
    disableTwoFactor,
    regenerateRecoveryCodes,
  };
};
