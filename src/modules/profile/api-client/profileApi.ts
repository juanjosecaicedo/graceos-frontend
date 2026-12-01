import { BaseApi } from "@/lib/api/baseApi";
import type { UpdateProfileData, ChangePasswordData } from "@/types/profile";

class ProfileApi extends BaseApi {
  updateProfile(data: UpdateProfileData) {
    return this.request("/profile", {
      method: "PATCH",
      body: JSON.stringify(data),
    });
  }

  changePassword(data: ChangePasswordData) {
    return this.request("/profile/password", {
      method: "PATCH",
      body: JSON.stringify(data),
    });
  }

  revokeSession(tokenId: number) {
    return this.request(`/profile/sessions/${tokenId}`, { method: "DELETE" });
  }

  revokeAllSessions() {
    return this.request("/profile/sessions", { method: "DELETE" });
  }

  deleteAccount() {
    return this.request("/profile", { method: "DELETE" });
  }
}

export const profileApi = new ProfileApi("/api");
