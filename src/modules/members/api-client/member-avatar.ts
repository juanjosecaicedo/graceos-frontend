import { BaseApi } from "@/lib/api/baseApi";
import type { MemberResource } from "@/modules/members/types/members";
import type { AvatarPresetsCollection, UpdateMemberAvatarData } from "@/modules/members/types/avatar";

type AvatarResponse = { data: MemberResource; message?: string };

class MemberAvatar extends BaseApi {
  constructor() {
    super("/api");
  }

  async presets() {
    return this.request<AvatarPresetsCollection>("/avatar-presets");
  }

  async update(memberId: string | number, data: UpdateMemberAvatarData) {
    return this.request<AvatarResponse>(`/members/${memberId}/avatar`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  }

  async uploadPhoto(memberId: string | number, photo: File) {
    const body = new FormData();
    body.append("photo", photo, photo.name);
    return this.request<AvatarResponse>(`/members/${memberId}/avatar/photo`, { method: "POST", body });
  }

  async remove(memberId: string | number) {
    return this.request<AvatarResponse>(`/members/${memberId}/avatar`, { method: "DELETE" });
  }
}

export const MemberAvatarApi = new MemberAvatar();
