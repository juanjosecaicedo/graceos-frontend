import type { ColumnDef } from "@tanstack/react-table";
import type { TFunction } from "@/context/i18n-context";
import type { MemberResource } from "@/modules/members/types/members";
import { MemberAvatarTypeBadge } from "./member-avatar-type-badge";

export const getMemberAvatarColumn = (t: TFunction): ColumnDef<MemberResource> => ({
  accessorKey: "attributes.avatar_type",
  header: t("members.columns.avatar"),
  cell: ({ row }) => <MemberAvatarTypeBadge type={row.original.attributes.avatar_type} />,
});
