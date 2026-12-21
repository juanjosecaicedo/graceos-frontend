"use client"

import { ColumnDef } from "@tanstack/react-table"
import { Mail, Phone } from "lucide-react"
import { MemberResource } from "@/modules/members/types/members"
import type { TFunction } from "@/context/i18n-context"
import UserAvatar from "@/components/user-avatar"
import { getGenderLabel, getMaritalLabel } from "@/modules/members/utils/visitorFormatters"

export const getVisitorColumns = (t: TFunction): ColumnDef<MemberResource>[] => [
  {
    accessorKey: "attributes.full_name",
    header: t("members.visitors.columns.visitor"),
    cell: ({ row }) => {
      const attrs = row.original.attributes
      return (
        <div className="flex items-center space-x-3">
          <UserAvatar name={attrs.full_name} color={attrs.color} avatar={attrs.avatar_url ?? undefined} />
          <span className="font-medium text-nowrap">{attrs.full_name}</span>
        </div>
      )
    },
  },
  {
    accessorKey: "attributes.email",
    header: t("members.visitors.columns.email"),
    cell: ({ row }) => {
      const email = row.original.attributes.email
      return email ? (
        <div className="flex items-center gap-1 text-sm text-nowrap">
          <Mail className="h-3 w-3 text-muted-foreground" />
          {email}
        </div>
      ) : (
        <span className="text-muted-foreground">—</span>
      )
    },
  },
  {
    accessorKey: "attributes.phone",
    header: t("members.visitors.columns.phone"),
    cell: ({ row }) => {
      const phone = row.original.attributes.phone
      return phone ? (
        <div className="flex items-center gap-1 text-sm">
          <Phone className="h-3 w-3 text-muted-foreground" />
          {phone}
        </div>
      ) : (
        <span className="text-muted-foreground">—</span>
      )
    },
  },
  {
    accessorKey: "attributes.gender",
    header: t("members.visitors.columns.gender"),
    cell: ({ row }) => (
      <span className="text-sm">
        {getGenderLabel(row.original.attributes.gender, t)}
      </span>
    ),
  },
  {
    accessorKey: "attributes.marital_status",
    header: t("members.visitors.columns.marital_status"),
    cell: ({ row }) => (
      <span className="text-sm">
        {getMaritalLabel(row.original.attributes.marital_status, t)}
      </span>
    ),
  },
  {
    accessorKey: "attributes.visit_date",
    header: t("members.visitors.columns.visit_date"),
    cell: ({ row }) => (
      <span className="text-sm text-muted-foreground text-nowrap">
        {row.original.attributes.membership_date}
      </span>
    ),
  },
]
