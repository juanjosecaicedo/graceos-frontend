"use client";

import { useEffect, useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Search, X, Filter, CheckCheck, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useTranslation } from "@/context/i18n-context";
import { useNotifications } from "@/modules/notifications/hooks/useNotificationsQueries";
import { useNotificationsMutations } from "@/modules/notifications/hooks/useNotificationsMutations";
import NotificationStats from "@/modules/notifications/components/notification-stats";
import NotificationList from "@/modules/notifications/components/notification-list";
import { NotificationData } from "../types";

const NOTIFIABLE_ROUTES: Record<string, string> = {
  event: "/events",
  "App\\Notifications\\Appointment\\AppointmentCreatedNotification":
    "/appointments",
  "App\\Notifications\\Service\\ServiceCreatedNotification": "/services",
  "App\\Notifications\\Volunteer\\VolunteerEnrollmentCreatedNotification":
    "/volunteering",
};

export default function NotificationsContent() {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterPriority, setFilterPriority] = useState("all");
  const [statusFilter, setStatusFilter] = useState<"all" | "unread" | "read">(
    "all",
  );
  const [currentPage, setCurrentPage] = useState(1);

  const { t } = useTranslation();

  const {
    data: notificationsData,
    isFetching: loading,
    error: notificationsError,
  } = useNotifications(currentPage);

  const { markAsRead, markAllAsRead } = useNotificationsMutations();

  useEffect(() => {
    if (notificationsError) {
      toast(t("common.error"), {
        description: t("notifications.messages.load_error_desc"),
      });
    }
  }, [notificationsError, t]);

  const notifications = notificationsData?.notifications ?? [];
  const totalPages = notificationsData?.totalPages ?? 1;
  const stats = notificationsData?.stats ?? {
    total: 0,
    unread: 0,
    readRate: 0,
  };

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
          : !!notification.read_at;

    return matchesSearch && matchesPriority && matchesStatus;
  });

  const resolveNotifiable = (notification: NotificationData): string => {
    const basePath = NOTIFIABLE_ROUTES[notification.type];
    return basePath
      ? `${basePath}/${notification.source_id}`
      : "/notifications";
  };

  const handleClearFilters = () => {
    setSearchTerm("");
    setFilterPriority("all");
    setStatusFilter("all");
    setCurrentPage(1);
  };

  const isFiltered =
    searchTerm !== "" || filterPriority !== "all" || statusFilter !== "all";

  return (
    <div className="flex flex-col gap-6">
      <NotificationStats stats={stats} />

      <Card className="border-border/60 shadow-sm">
        <CardHeader className="border-b bg-muted/20 pb-4">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-3">
                <CardTitle className="text-xl font-semibold tracking-tight">
                  {t("notifications.history.title")}
                </CardTitle>
                {stats.unread > 0 && (
                  <Badge
                    variant="secondary"
                    className="bg-amber-500/15 text-amber-700 dark:text-amber-300 font-medium"
                  >
                    {stats.unread}{" "}
                    {t("notifications.status.unread").toLowerCase()}
                  </Badge>
                )}
              </div>
              <CardDescription>
                {t("notifications.history.description")}
              </CardDescription>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {stats.unread > 0 && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => markAllAsRead.mutate()}
                  disabled={markAllAsRead.isPending}
                  className="h-9 gap-1.5 text-xs font-medium border-primary/20 hover:border-primary/40 hover:bg-primary/5"
                >
                  {markAllAsRead.isPending ? (
                    <Loader2 className="size-3.5 animate-spin" />
                  ) : (
                    <CheckCheck className="size-3.5 text-primary" />
                  )}
                  <span>{t("notifications.mark_all_as_read")}</span>
                </Button>
              )}

              <Tabs
                value={statusFilter}
                onValueChange={(val) => {
                  setStatusFilter(val as "all" | "unread" | "read");
                  setCurrentPage(1);
                }}
                className="w-full sm:w-auto"
              >
                <TabsList className="grid w-full grid-cols-3 sm:w-auto">
                  <TabsTrigger value="all" className="px-3 text-xs sm:text-sm">
                    {t("notifications.filters.status_all")}
                  </TabsTrigger>
                  <TabsTrigger
                    value="unread"
                    className="gap-1.5 px-3 text-xs sm:text-sm"
                  >
                    {t("notifications.filters.status_unread")}
                    {stats.unread > 0 && (
                      <Badge
                        variant="secondary"
                        className="px-1.5 py-0 text-[10px] font-medium bg-amber-500/15 text-amber-700 dark:text-amber-300"
                      >
                        {stats.unread}
                      </Badge>
                    )}
                  </TabsTrigger>
                  <TabsTrigger value="read" className="px-3 text-xs sm:text-sm">
                    {t("notifications.filters.status_read")}
                  </TabsTrigger>
                </TabsList>
              </Tabs>
            </div>
          </div>

          <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder={t("notifications.filters.search_placeholder")}
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setCurrentPage(1);
                }}
                className="pl-9 pr-8"
              />
              {searchTerm && (
                <button
                  onClick={() => setSearchTerm("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-0.5 text-muted-foreground hover:bg-muted hover:text-foreground"
                >
                  <X className="size-3.5" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <Select
                value={filterPriority}
                onValueChange={(val) => {
                  setFilterPriority(val);
                  setCurrentPage(1);
                }}
              >
                <SelectTrigger className="w-full sm:w-[190px]">
                  <div className="flex items-center gap-2 truncate">
                    <Filter className="size-3.5 text-muted-foreground" />
                    <SelectValue
                      placeholder={t("notifications.filters.filter_priority")}
                    />
                  </div>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">
                    {t("notifications.filters.all_priorities")}
                  </SelectItem>
                  <SelectItem value="baja">
                    <span className="flex items-center gap-2">
                      <span className="size-2 rounded-full bg-slate-400" />
                      {t("notifications.priorities.low")}
                    </span>
                  </SelectItem>
                  <SelectItem value="normal">
                    <span className="flex items-center gap-2">
                      <span className="size-2 rounded-full bg-blue-500" />
                      {t("notifications.priorities.normal")}
                    </span>
                  </SelectItem>
                  <SelectItem value="alta">
                    <span className="flex items-center gap-2">
                      <span className="size-2 rounded-full bg-orange-500" />
                      {t("notifications.priorities.high")}
                    </span>
                  </SelectItem>
                  <SelectItem value="urgente">
                    <span className="flex items-center gap-2">
                      <span className="size-2 rounded-full bg-red-500" />
                      {t("notifications.priorities.urgent")}
                    </span>
                  </SelectItem>
                </SelectContent>
              </Select>

              {isFiltered && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleClearFilters}
                  className="h-9 px-2.5 text-xs text-muted-foreground hover:text-foreground"
                >
                  <X className="mr-1 size-3.5" />
                  {t("notifications.filters.clear_search")}
                </Button>
              )}
            </div>
          </div>
        </CardHeader>

        <CardContent className="pt-6">
          <NotificationList
            notifications={filteredNotifications}
            loading={loading}
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
            resolveNotifiable={resolveNotifiable}
            isFiltered={isFiltered}
            onClearFilters={handleClearFilters}
            onMarkAsRead={(id) => markAsRead.mutate(id)}
          />
        </CardContent>
      </Card>
    </div>
  );
}
