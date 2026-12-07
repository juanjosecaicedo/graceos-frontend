import { FileText, Pencil, Plus, Trash2 } from "lucide-react"
import { useTranslation } from "@/context/i18n-context"
import type { AuditLogResource } from "@/modules/audit-logs/types"

const ICONS: Record<string, typeof Plus> = { CREATED: Plus, UPDATED: Pencil, DELETED: Trash2 }

export function ActivityRow({ activity }: { activity: AuditLogResource }) {
  const { t } = useTranslation()
  const { action, label, user, user_id, created_at, metadata } = activity.attributes
  const Icon = ICONS[action] ?? FileText
  const actor =
    user?.data?.attributes?.name ??
    (user_id ? t("dashboard.activity.user", { id: user_id }) : t("dashboard.activity.system"))
  const name = typeof metadata?.name === "string" ? ` ${t("dashboard.activity.about", { name: metadata.name })}` : ""

  return (
    <li className="flex items-start gap-3">
      <span className="grid size-[30px] shrink-0 place-items-center rounded-lg bg-muted text-muted-foreground">
        <Icon className="size-3.5" />
      </span>
      <div className="min-w-0">
        <p className="text-[13px]">
          <strong className="font-semibold">{actor}</strong> {t(`dashboard.activity.${ICONS[action] ? action : "other"}`)}{" "}
          {label}
          {name}
        </p>
        <p className="text-xs text-muted-foreground">{created_at}</p>
      </div>
    </li>
  )
}
