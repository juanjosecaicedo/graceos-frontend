"use client";

import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyMedia,
  EmptyHeader,
  EmptyTitle,
  EmptyDescription,
  EmptyContent,
} from "@/components/ui/empty";
import { BellOff } from "lucide-react";
import { useTranslation } from "@/context/i18n-context";
import { NotificationData } from "@/modules/notifications/types";
import { useRouter } from "next/navigation";
import { NotificationSkeleton } from "./notification-skeleton";
import { NotificationListItem } from "./notification-list-item";
import { NotificationPagination } from "./notification-pagination";

interface NotificationListProps {
  notifications: NotificationData[];
  loading: boolean;
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  resolveNotifiable: (notification: NotificationData) => string;
  isFiltered?: boolean;
  onClearFilters?: () => void;
  onMarkAsRead?: (id: string) => void;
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
}: NotificationListProps) {
  const { t } = useTranslation();
  const router = useRouter();

  if (loading) return <NotificationSkeleton />;

  if (notifications.length === 0) {
    return (
      <Empty className="py-12 border border-dashed rounded-xl">
        <EmptyMedia variant="icon">
          <BellOff className="size-6 text-muted-foreground" />
        </EmptyMedia>
        <EmptyHeader>
          <EmptyTitle>{t("notifications.history.no_notifications")}</EmptyTitle>
          <EmptyDescription>{t("notifications.history.no_notifications_desc")}</EmptyDescription>
        </EmptyHeader>
        {isFiltered && onClearFilters && (
          <EmptyContent>
            <Button variant="outline" size="sm" onClick={onClearFilters}>
              {t("notifications.filters.clear_search")}
            </Button>
          </EmptyContent>
        )}
      </Empty>
    );
  }

  const handleItemClick = (notification: NotificationData) => {
    if (!notification.read_at && onMarkAsRead) {
      onMarkAsRead(notification.id);
    }
    if (notification.notifiable_type && notification.source_id) {
      router.push(resolveNotifiable(notification));
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3">
        {notifications.map((n) => (
          <NotificationListItem key={n.id} notification={n} onItemClick={handleItemClick} />
        ))}
      </div>
      <NotificationPagination
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={onPageChange}
      />
    </div>
  );
}
