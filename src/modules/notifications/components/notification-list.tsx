import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Empty,
  EmptyMedia,
  EmptyHeader,
  EmptyTitle,
  EmptyDescription,
  EmptyContent,
} from "@/components/ui/empty"
import {
  Bell,
  BellOff,
  Calendar,
  Clock,
  Church,
  Users,
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  Sparkles,
} from "lucide-react"
import { useTranslation } from "@/context/i18n-context"
import { NotificationData } from "@/modules/notifications/types"
import { useRouter } from "next/navigation"
import { cn } from "@/lib/utils"

function getNotificationIcon(type: string) {
  if (type.includes("event") || type.includes("Event")) {
    return {
      icon: Calendar,
      color: "bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20",
    }
  }
  if (type.includes("Appointment")) {
    return {
      icon: Clock,
      color: "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20",
    }
  }
  if (type.includes("Service")) {
    return {
      icon: Church,
      color: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
    }
  }
  if (type.includes("Volunteer")) {
    return {
      icon: Users,
      color: "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20",
    }
  }
  return {
    icon: Bell,
    color: "bg-primary/10 text-primary border-primary/20",
  }
}

function getPriorityBadge(priority: string | null, t: (key: string) => string) {
  if (!priority) return null

  switch (priority.toLowerCase()) {
    case "urgente":
      return (
        <Badge variant="secondary" className="bg-red-500/10 text-red-700 dark:text-red-300 border-red-500/20 text-[11px] font-normal">
          {t("notifications.priorities.urgent")}
        </Badge>
      )
    case "alta":
      return (
        <Badge variant="secondary" className="bg-orange-500/10 text-orange-700 dark:text-orange-300 border-orange-500/20 text-[11px] font-normal">
          {t("notifications.priorities.high")}
        </Badge>
      )
    case "normal":
      return (
        <Badge variant="secondary" className="bg-blue-500/10 text-blue-700 dark:text-blue-300 border-blue-500/20 text-[11px] font-normal">
          {t("notifications.priorities.normal")}
        </Badge>
      )
    case "baja":
      return (
        <Badge variant="outline" className="text-muted-foreground text-[11px] font-normal">
          {t("notifications.priorities.low")}
        </Badge>
      )
    default:
      return (
        <Badge variant="outline" className="text-xs font-normal">
          {priority}
        </Badge>
      )
  }
}

function NotificationSkeleton() {
  return (
    <div className="flex flex-col gap-3">
      {[1, 2, 3, 4].map((i) => (
        <div key={i} className="flex items-start gap-4 rounded-xl border p-4">
          <Skeleton className="size-10 rounded-xl shrink-0" />
          <div className="flex flex-1 flex-col gap-2">
            <div className="flex items-center gap-2">
              <Skeleton className="h-4 w-1/3 rounded-md" />
              <Skeleton className="h-4 w-16 rounded-full" />
            </div>
            <Skeleton className="h-3 w-3/4 rounded-md" />
            <Skeleton className="h-3 w-1/4 rounded-md" />
          </div>
        </div>
      ))}
    </div>
  )
}

export default function NotificationList({
  notifications,
  loading,
  currentPage,
  totalPages,
  onPageChange,
  resolveNotifiable,
  isFiltered = false,
  onClearFilters,
  onMarkAsRead,
}: {
  notifications: NotificationData[]
  loading: boolean
  currentPage: number
  totalPages: number
  onPageChange: (page: number) => void
  resolveNotifiable: (notification: NotificationData) => string
  isFiltered?: boolean
  onClearFilters?: () => void
  onMarkAsRead?: (id: string) => void
}) {
  const { t } = useTranslation()
  const router = useRouter()

  if (loading) {
    return <NotificationSkeleton />
  }

  if (notifications.length === 0) {
    return (
      <Empty className="py-12 border border-dashed rounded-xl">
        <EmptyMedia variant="icon">
          <BellOff className="size-6 text-muted-foreground" />
        </EmptyMedia>
        <EmptyHeader>
          <EmptyTitle>{t("notifications.history.no_notifications")}</EmptyTitle>
          <EmptyDescription>
            {t("notifications.history.no_notifications_desc")}
          </EmptyDescription>
        </EmptyHeader>
        {isFiltered && onClearFilters && (
          <EmptyContent>
            <Button variant="outline" size="sm" onClick={onClearFilters}>
              {t("notifications.filters.clear_search")}
            </Button>
          </EmptyContent>
        )}
      </Empty>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3">
        {notifications.map((notification) => {
          const typeInfo = getNotificationIcon(notification.type)
          const IconComponent = typeInfo.icon
          const isUnread = !notification.read_at
          const isClickable = !!(notification.notifiable_type && notification.source_id)

          return (
            <div
              key={notification.id}
              onClick={() => {
                if (isUnread && onMarkAsRead) {
                  onMarkAsRead(notification.id)
                }
                if (isClickable) {
                  router.push(resolveNotifiable(notification))
                }
              }}
              className={cn(
                "group relative flex items-start gap-4 rounded-xl border p-4 transition-all duration-200",
                isUnread
                  ? "border-l-4 border-l-primary bg-primary/[0.02] dark:bg-primary/[0.04] shadow-xs"
                  : "bg-card hover:bg-muted/40",
                isClickable && "cursor-pointer hover:border-primary/40 hover:shadow-sm"
              )}
            >
              <div
                className={cn(
                  "flex size-10 shrink-0 items-center justify-center rounded-xl border",
                  typeInfo.color
                )}
              >
                <IconComponent className="size-5" />
              </div>

              <div className="flex flex-1 flex-col gap-1.5 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-semibold text-sm tracking-tight text-foreground truncate max-w-[400px]">
                    {notification.title}
                  </h3>

                  {getPriorityBadge(notification.priority, t)}

                  <Badge
                    variant={isUnread ? "default" : "secondary"}
                    className={cn(
                      "text-[10px] px-2 py-0 font-normal",
                      isUnread && "bg-primary text-primary-foreground"
                    )}
                  >
                    {isUnread && <span className="mr-1 size-1.5 rounded-full bg-primary-foreground animate-pulse" />}
                    {isUnread ? t("notifications.status.unread") : t("notifications.status.read")}
                  </Badge>
                </div>

                <p className="text-sm text-muted-foreground line-clamp-2 leading-relaxed">
                  {notification.message}
                </p>

                <div className="mt-1 flex items-center justify-between text-xs text-muted-foreground">
                  <div className="flex items-center gap-1.5">
                    <Clock className="size-3.5 text-muted-foreground/70" />
                    <span>{notification.created_at}</span>
                  </div>

                  {isClickable && (
                    <span className="flex items-center font-medium text-xs text-primary opacity-80 group-hover:opacity-100 transition-opacity">
                      <span>Ver detalle</span>
                      <ArrowRight className="ml-1 size-3.5 transition-transform group-hover:translate-x-1" />
                    </span>
                  )}
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between border-t pt-4 mt-2">
          <p className="text-xs text-muted-foreground">
            {t("common.page_x_of_y", { current: currentPage, total: totalPages })}
          </p>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => onPageChange(Math.max(1, currentPage - 1))}
              disabled={currentPage === 1}
              className="gap-1 h-8 text-xs"
            >
              <ChevronLeft className="size-3.5" />
              {t("common.previous")}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
              disabled={currentPage === totalPages}
              className="gap-1 h-8 text-xs"
            >
              {t("common.next")}
              <ChevronRight className="size-3.5" />
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}

