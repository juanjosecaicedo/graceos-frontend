"use client"

import { ColumnDef } from "@tanstack/react-table"
import { Badge } from "@/components/ui/badge"
import { MapPin } from "lucide-react"
import { MemberResource } from "@/modules/members/types/members"
import CellChurch from "@/components/cell-chruch"
import type { TFunction } from "@/context/i18n-context"
import { cn } from "cn"
import { MemberNameCell } from "./cells/MemberNameCell"
import { getMemberAvatarColumn } from "./avatar/member-avatar-column"
import { MemberDocumentCell } from "./cells/MemberDocumentCell"
import { MemberContactCell } from "./cells/MemberContactCell"
import { MemberBaptismBadge } from "./cells/MemberBaptismBadge"
import { MemberStatusBadge } from "./cells/MemberStatusBadge"
import { getLevelLabel, getSpiritualBadgeClass } from "../utils/memberColumnFormatters"

export const getColumns = (t: TFunction): ColumnDef<MemberResource>[] => [
  {
    accessorKey: "attributes.full_name",
    header: t("members.columns.member"),
    cell: ({ row }) => <MemberNameCell attrs={row.original.attributes} t={t} />,
  },
  getMemberAvatarColumn(t),
  {
    accessorKey: "attributes.document_type",
    header: t("members.columns.document"),
    cell: ({ row }) => {
      const { document_type, document_number } = row.original.attributes
      return <MemberDocumentCell documentType={document_type} documentNumber={document_number} t={t} />
    },
  },
  {
    accessorKey: "attributes.email",
    header: t("members.columns.contact"),
    cell: ({ row }) => <MemberContactCell attrs={row.original.attributes} />,
  },
  {
    accessorKey: "attributes.address",
    header: t("members.columns.address"),
    cell: ({ row }) => {
      const { address } = row.original.attributes
      if (!address) return <span className="text-xs text-muted-foreground italic">—</span>
      return (
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <MapPin className="size-3 shrink-0 text-muted-foreground/70" />
          <span className="truncate max-w-[200px]" title={address}>{address}</span>
        </div>
      )
    },
  },
  {
    accessorKey: "attributes.church.data.name",
    header: t("members.columns.church"),
    cell: ({ row }) => {
      const { church, church_id } = row.original.attributes
      if (!church?.data) {
        return <span className="text-xs text-muted-foreground italic">{t("members.columns.no_church")}</span>
      }
      return (
        <CellChurch
          id={church_id}
          name={church.data.name}
          address={church.data.address}
          email={church.data.email}
        />
      )
    },
  },
  {
    accessorKey: "attributes.spiritual_level",
    header: t("members.columns.spiritual_level"),
    cell: ({ row }) => {
      const { spiritual_level } = row.original.attributes
      if (!spiritual_level) return null
      return (
        <Badge
          variant="outline"
          className={cn("text-xs font-medium border text-nowrap", getSpiritualBadgeClass(spiritual_level))}
        >
          {getLevelLabel(spiritual_level, t)}
        </Badge>
      )
    },
  },
  {
    accessorKey: "attributes.baptized",
    header: t("members.columns.baptism"),
    cell: ({ row }) => {
      const { baptized, baptism_date } = row.original.attributes
      return <MemberBaptismBadge baptized={baptized} baptismDate={baptism_date} t={t} />
    },
  },
  {
    accessorKey: "attributes.status",
    header: t("members.columns.status"),
    cell: ({ row }) => <MemberStatusBadge status={row.original.attributes.status} t={t} />,
  },
]
