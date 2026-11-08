"use client"

import { ColumnDef } from "@tanstack/react-table"
import { Building2 } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import type { TFunction } from "@/context/i18n-context"
import {
  PASTORAL_ROLE_LABELS,
  PASTOR_STATUS_LABELS,
  PastoralRole,
  PastorResource,
  PastorStatus,
} from "@/modules/pastors/types"
import {
  PastorContractCell,
  PastorCredentialCell,
  PastorMemberCell,
} from "./cells/pastor-cells"

const STATUS_VARIANTS: Record<PastorStatus, "default" | "secondary" | "destructive" | "outline"> = {
  active: "default",
  inactive: "secondary",
  retired: "outline",
  suspended: "destructive",
  on_leave: "secondary",
}

export const getPastorColumns = (t: TFunction, locale?: string): ColumnDef<PastorResource>[] => [
  {
    id: "member",
    header: t("pastors.columns.pastor"),
    cell: ({ row }) => <PastorMemberCell pastor={row.original} />,
  },
  {
    id: "pastoral_role",
    header: t("pastors.columns.role"),
    cell: ({ row }) => {
      const role = row.original.attributes.pastoral_role as PastoralRole
      const key = PASTORAL_ROLE_LABELS[role]
      return (
        <Badge variant="outline" className="font-mono text-[11px] py-0.5 px-2 bg-primary/5 text-primary border-primary/20">
          {key ? t(key) : role}
        </Badge>
      )
    },
  },
  {
    id: "church",
    header: t("pastors.columns.church"),
    cell: ({ row }) => {
      const church = row.original.attributes.church?.data
      if (!church?.name) return <span className="text-xs text-muted-foreground font-mono">—</span>
      return (
        <div className="flex items-center gap-1.5 text-xs text-foreground font-medium truncate max-w-[180px]">
          <Building2 className="size-3.5 text-muted-foreground shrink-0" />
          <span className="truncate">{church.name}</span>
        </div>
      )
    },
  },
  {
    id: "status",
    header: t("pastors.columns.status"),
    cell: ({ row }) => {
      const status = row.original.attributes.status as PastorStatus
      const key = PASTOR_STATUS_LABELS[status]
      return (
        <Badge variant={STATUS_VARIANTS[status] ?? "outline"} className="font-mono text-xs">
          {key ? t(key) : status}
        </Badge>
      )
    },
  },
  {
    id: "active_contract",
    header: t("pastors.columns.contract"),
    cell: ({ row }) => <PastorContractCell pastor={row.original} t={t} />,
  },
  {
    id: "credential_expiry",
    header: t("pastors.columns.credential"),
    cell: ({ row }) => <PastorCredentialCell expiry={row.original.attributes.credential_expiry_date} locale={locale} />,
  },
]
