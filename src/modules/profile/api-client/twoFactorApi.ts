import { BaseApi, ApiRequestError } from "@/lib/api/baseApi";
import type {
  ConfirmTwoFactorData,
  DisableTwoFactorData,
  RegenerateRecoveryCodesData,
  TwoFactorConfirmResponse,
  TwoFactorDisableResponse,
  TwoFactorRecoveryCodesResponse,
  TwoFactorSetupResponse,
} from "@/types/profile";

class TwoFactorApi extends BaseApi {
  setup() {
    return this.request<TwoFactorSetupResponse>("/2fa/setup", { method: "POST" });
  }

  confirm(data: ConfirmTwoFactorData) {
    return this.request<TwoFactorConfirmResponse>("/2fa/confirm", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  disable(data: DisableTwoFactorData) {
    return this.request<TwoFactorDisableResponse>("/2fa/disable", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  regenerateRecoveryCodes(data: RegenerateRecoveryCodesData) {
    return this.request<TwoFactorRecoveryCodesResponse>("/2fa/recovery-codes", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }
}

export const twoFactorApi = new TwoFactorApi("/api");

export function extractFirstFieldError(error: unknown): string | undefined {
  if (error instanceof ApiRequestError && error.details && typeof error.details === "object") {
    const details = error.details as Record<string, unknown>;
    if (details.errors && typeof details.errors === "object") {
      const values = Object.values(details.errors as Record<string, unknown>).flat();
      const first = values[0];
      if (typeof first === "string") return first;
    }
    if (typeof details.message === "string") return details.message;
  }
  if (error instanceof Error) return error.message;
  return undefined;
}
