import { ApiCollection } from "@/types/Api";

export type MemberAvatarType = "photo" | "preset" | "initials";

export interface AvatarPresetAttributes {
  key: string;
  group: string;
  group_label: string;
  label: string;
  url: string;
}

export type AvatarPresetsCollection = ApiCollection<AvatarPresetAttributes>;

export interface UpdateMemberAvatarData {
  avatar_type: Exclude<MemberAvatarType, "photo">;
  avatar_preset?: string | null;
  color?: string | null;
}

export const avatarKeys = {
  presets: () => ["avatar-presets"] as const,
};
