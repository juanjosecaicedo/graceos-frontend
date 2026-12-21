import type { DataTableFilter, SortOption } from "@/components/data-table/types";
import type { TFunction } from "@/context/i18n-context";

export const MEMBERS_TABLE_SCHEMA = {
  status: { type: "string", defaultValue: "all", allowedValues: ["all", "active", "inactive", "transferred"] },
  spiritual_level: { type: "string", defaultValue: "all", allowedValues: ["all", "new_believer", "growing", "mature", "leader"] },
  avatar_type: { type: "string", defaultValue: "all", allowedValues: ["all", "photo", "preset", "initials"] },
  church_id: { type: "number" },
} as const;

interface MemberFilterHandlers {
  status: string;
  spiritualLevel: string;
  avatarType: string;
  onAvatarTypeChange: (value: string) => void;
  onStatusChange: (value: string) => void;
  onSpiritualLevelChange: (value: string) => void;
  t: TFunction;
}

export function buildMemberTableFilters({
  status,
  spiritualLevel,
  avatarType,
  onAvatarTypeChange,
  onStatusChange,
  onSpiritualLevelChange,
  t,
}: MemberFilterHandlers): DataTableFilter[] {
  return [
    {
      key: "status",
      label: t("members.filters.status"),
      value: status || "all",
      onChange: onStatusChange,
      options: [
        { label: t("members.filters.all_status"), value: "all" },
        { label: t("members.filters.active"), value: "active" },
        { label: t("members.filters.inactive"), value: "inactive" },
        { label: t("members.filters.transferred"), value: "transferred" },
      ],
    },
    {
      key: "spiritual_level",
      label: t("members.filters.spiritual_level"),
      value: spiritualLevel || "all",
      onChange: onSpiritualLevelChange,
      options: [
        { label: t("members.filters.all_levels"), value: "all" },
        { label: t("members.filters.new_believer"), value: "new_believer" },
        { label: t("members.filters.growing"), value: "growing" },
        { label: t("members.filters.mature"), value: "mature" },
        { label: t("members.filters.leader"), value: "leader" },
      ],
    },
    {
      key: "avatar_type",
      label: t("members.filters.avatar"),
      value: avatarType || "all",
      onChange: onAvatarTypeChange,
      options: [
        { label: t("members.filters.all_avatars"), value: "all" },
        { label: t("members.avatar.types.photo"), value: "photo" },
        { label: t("members.avatar.types.preset"), value: "preset" },
        { label: t("members.avatar.types.initials"), value: "initials" },
      ],
    },
  ];
}

export function buildMemberSortOptions(t: TFunction): SortOption[] {
  return [
    { value: "first_name", label: t("members.sort.first_name") },
    { value: "last_name", label: t("members.sort.last_name") },
    { value: "created_at", label: t("members.sort.created_at") },
    { value: "updated_at", label: t("members.sort.updated_at") },
  ];
}

