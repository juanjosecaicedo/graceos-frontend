import type { ColumnDef } from "@tanstack/react-table"
import { Badge } from "@/components/ui/badge"
import { Phone } from "lucide-react"
import UserAvatar from "@/components/user-avatar"
import type { ChurchResponsible } from "@/modules/churches/types"
import type { TFunction } from "@/context/i18n-context"

const STATUS_KEYS: Record<string, string> = {
  active: "churches.responsibles.statuses.active",
  inactive: "churches.responsibles.statuses.inactive",
  development: "churches.responsibles.statuses.development",
}

const STATUS_VARIANTS: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
  active: "default",
  development: "secondary",
  inactive: "destructive",
}

export const getChurchResponsiblesColumns = (t: TFunction): ColumnDef<ChurchResponsible>[] => [
  {
    accessorKey: "fullName",
    header: t("churches.responsibles.table.columns.responsible"),
    cell: ({ row }) => {
      const { firstName, lastName, fullName, color, avatarUrl } = row.original
      return (
        <div className="flex items-center gap-2">
          <UserAvatar name={`${firstName} ${lastName}`} color={color ?? undefined} avatar={avatarUrl || undefined} className="h-9 w-9" />
          <div>
            <div className="font-semibold">{fullName}</div>
            <div className="text-xs text-muted-foreground">{t("churches.responsibles.table.columns.person")}</div>
          </div>
        </div>
      )
    },
  },
  {
    accessorKey: "churches",
    header: t("churches.responsibles.table.columns.churches"),
    cell: ({ row }) => {
      const { churchName, churchAddress, churchEmail } = row.original
      return (
        <div className="space-y-1">
          <div className="font-medium">{churchName}</div>
          {churchAddress && <div className="text-xs text-muted-foreground">{churchAddress}</div>}
          {churchEmail && <div className="text-xs text-muted-foreground">{churchEmail}</div>}
        </div>
      )
    },
  },
  {
    accessorKey: "email",
    header: t("churches.responsibles.table.columns.email"),
  },
  {
    accessorKey: "phone",
    header: t("churches.responsibles.table.columns.phone"),
    cell: ({ row }) => {
      const { phone } = row.original
      return (
        <div className="flex items-center gap-1">
          <Phone className="h-3 w-3 text-muted-foreground" />
          <span>{phone}</span>
        </div>
      )
    },
  },
  {
    accessorKey: "status",
    header: t("churches.responsibles.table.columns.status"),
    cell: ({ row }) => {
      const { status } = row.original
      return (
        <Badge variant={STATUS_VARIANTS[status] ?? "outline"}>
          {t(STATUS_KEYS[status] ?? `churches.responsibles.statuses.${status}`)}
        </Badge>
      )
    },
  },
]
