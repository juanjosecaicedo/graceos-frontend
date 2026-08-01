import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Bell, Loader2 } from "lucide-react"
import { useTranslation } from "@/context/i18n-context"
import { NotificationData } from "@/modules/notifications/types"
import { useRouter } from "next/navigation"
import { cn } from "@/lib/utils"

const PRIORITY_COLORS: Record<string, string> = {
  urgente: "bg-red-100 text-red-800 border-red-200",
  alta: "bg-orange-100 text-orange-800 border-orange-200",
  normal: "bg-blue-100 text-blue-800 border-blue-200",
  baja: "bg-gray-100 text-gray-800 border-gray-200",
}

function getPriorityColor(priority: string) {
  return PRIORITY_COLORS[priority] || PRIORITY_COLORS.normal
}

export default function NotificationList({
  notifications,
  loading,
  currentPage,
  totalPages,
  onPageChange,
  resolveNotifiable,
}: {
  notifications: NotificationData[]
  loading: boolean
  currentPage: number
  totalPages: number
  onPageChange: (page: number) => void
  resolveNotifiable: (notification: NotificationData) => string
}) {
  const { t } = useTranslation()
  const router = useRouter();

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    )
  }

  if (notifications.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        {t("notifications.history.no_notifications")}
      </div>
    )
  }

  return (
    <>
      <div className="space-y-4">
        {notifications.map((notification) => (
          <div
            key={notification.id}
            onClick={() => {
              if (notification.notifiable_type && notification.source_id) {
                router.push(resolveNotifiable(notification))
              }
            }}
            className={cn("flex items-center justify-between p-4 border rounded-lg transition-colors", {
              "hover:bg-accent": !notification.read_at,
              "bg-muted": notification.read_at,
              " cursor-pointer hover:bg-primary/10": notification.source_id
            })}
          >
            <div className="flex items-start space-x-4 flex-1">
              <div className="shrink-0">
                <Bell className="h-4 w-4" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-2">
                  <h3 className="font-medium truncate">{notification.title}</h3>
                  {notification.priority && (
                    <Badge
                      variant="outline"
                      className={`text-xs ${getPriorityColor(notification.priority)}`}
                    >
                      {notification.priority}
                    </Badge>
                  )}
                  <Badge variant={notification.read_at ? "secondary" : "default"}>
                    {notification.read_at ? t("notifications.status.read") : t("notifications.status.unread")}
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground mb-2 line-clamp-2">
                  {notification.message}
                </p>
                <div className="flex items-center gap-4 text-xs text-muted-foreground">
                  <span>🕒 {notification.created_at}</span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {totalPages > 1 && (
        <div className="flex justify-center gap-2 mt-6">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onPageChange(Math.max(1, currentPage - 1))}
            disabled={currentPage === 1}
          >
            {t("common.previous")}
          </Button>
          <span className="flex items-center px-4 text-sm text-muted-foreground">
            {t("common.page_x_of_y", { current: currentPage, total: totalPages })}
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
            disabled={currentPage === totalPages}
          >
            {t("common.next")}
          </Button>
        </div>
      )}
    </>
  )
}
