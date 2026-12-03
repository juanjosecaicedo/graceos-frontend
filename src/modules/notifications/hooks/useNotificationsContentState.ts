"use client";

import { useEffect, useState } from "react";
import { toast } from "@/lib/toast";
import { useTranslation } from "@/context/i18n-context";
import { useNotifications } from "../hooks/useNotificationsQueries";
import { useNotificationsMutations } from "../hooks/useNotificationsMutations";
import { NotificationData } from "../types";

export const NOTIFIABLE_ROUTES: Record<string, string> = {
  event: "/events",
  "App\\Notifications\\Appointment\\AppointmentCreatedNotification": "/appointments",
  "App\\Notifications\\Appointment\\AppointmentConfirmedNotification": "/appointments",
  "App\\Notifications\\Appointment\\AppointmentReminderNotification": "/appointments",
  "App\\Notifications\\Appointment\\AppointmentRejectedNotification": "/appointments",
  "App\\Notifications\\ServiceReminderNotification": "/services",
  "App\\Notifications\\Service\\ServiceCreatedNotification": "/services",
  "App\\Notifications\\Volunteer\\VolunteerEnrollmentCreatedNotification": "/volunteering",
  "App\\Notifications\\Volunteer\\VolunteerEnrollmentApprovedNotification": "/volunteering",
  "App\\Notifications\\Volunteer\\VolunteerEnrollmentRejectedNotification": "/volunteering",
  "App\\Notifications\\DailyVerse\\DailyVerseExpiredAlertNotification": "/platform/daily-verses",
  "App\\Notifications\\DailyVerse\\DailyVerseRejectedAlertNotification": "/platform/daily-verses",
};

export function resolveNotificationRoute(notification: NotificationData, locale: string): string {
  const type = notification.type || "";
  if (type.includes("DailyVerse")) {
    return `/${locale}/platform/daily-verses`;
  }
  const basePath = NOTIFIABLE_ROUTES[type];
  if (basePath) {
    return notification.source_id
      ? `/${locale}${basePath}/${notification.source_id}`
      : `/${locale}${basePath}`;
  }
  return `/${locale}/notifications`;
}

export function useNotificationsContentState() {
  const { t, locale } = useTranslation();
  const [searchTerm, setSearchTerm] = useState("");
  const [filterPriority, setFilterPriority] = useState("all");
  const [statusFilter, setStatusFilter] = useState<"all" | "unread" | "read">("all");
  const [currentPage, setCurrentPage] = useState(1);

  const { data: notificationsData, isFetching: loading, error } = useNotifications(currentPage);
  const { markAsRead, markAllAsRead } = useNotificationsMutations();

  useEffect(() => {
    if (error) {
      toast(t("common.error"), { description: t("notifications.messages.load_error_desc") });
    }
  }, [error, t]);

  const notifications = notificationsData?.notifications ?? [];
  const totalPages = notificationsData?.totalPages ?? 1;
  const stats = notificationsData?.stats ?? { total: 0, unread: 0, readRate: 0 };

  const filteredNotifications = notifications.filter((notification) => {
    const matchesSearch =
      notification.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      notification.message.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesPriority =
      filterPriority === "all" || notification.priority === filterPriority;
    const matchesStatus =
      statusFilter === "all"
        ? true
        : statusFilter === "unread"
          ? !notification.read_at
          : Boolean(notification.read_at);

    return matchesSearch && matchesPriority && matchesStatus;
  });

  const resolveNotifiable = (notification: NotificationData): string => {
    return resolveNotificationRoute(notification, locale);
  };

  const handleClearFilters = () => {
    setSearchTerm("");
    setFilterPriority("all");
    setStatusFilter("all");
    setCurrentPage(1);
  };

  return {
    t,
    searchTerm,
    setSearchTerm,
    filterPriority,
    setFilterPriority,
    statusFilter,
    setStatusFilter,
    currentPage,
    setCurrentPage,
    loading,
    stats,
    totalPages,
    filteredNotifications,
    resolveNotifiable,
    handleClearFilters,
    isFiltered: searchTerm !== "" || filterPriority !== "all" || statusFilter !== "all",
    markAsRead,
    markAllAsRead,
  };
}
