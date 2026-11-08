"use client";

import { Card, CardContent } from "@/components/ui/card";
import NotificationStats from "@/modules/notifications/components/notification-stats";
import NotificationList from "@/modules/notifications/components/notification-list";
import { useNotificationsContentState } from "../hooks/useNotificationsContentState";
import { NotificationsHeaderFilters } from "./notifications-header-filters";

export default function NotificationsContent() {
  const state = useNotificationsContentState();

  return (
    <div className="flex flex-col gap-6">
      <NotificationStats stats={state.stats} />

      <Card className="border-border/60 shadow-sm">
        <NotificationsHeaderFilters
          stats={state.stats}
          statusFilter={state.statusFilter}
          onStatusFilterChange={(val) => {
            state.setStatusFilter(val);
            state.setCurrentPage(1);
          }}
          searchTerm={state.searchTerm}
          onSearchChange={(val) => {
            state.setSearchTerm(val);
            state.setCurrentPage(1);
          }}
          filterPriority={state.filterPriority}
          onPriorityChange={(val) => {
            state.setFilterPriority(val);
            state.setCurrentPage(1);
          }}
          isFiltered={state.isFiltered}
          onClearFilters={state.handleClearFilters}
          onMarkAllAsRead={() => state.markAllAsRead.mutate()}
          isMarkingAllPending={state.markAllAsRead.isPending}
        />

        <CardContent className="pt-6">
          <NotificationList
            notifications={state.filteredNotifications}
            loading={state.loading}
            currentPage={state.currentPage}
            totalPages={state.totalPages}
            onPageChange={state.setCurrentPage}
            resolveNotifiable={state.resolveNotifiable}
            isFiltered={state.isFiltered}
            onClearFilters={state.handleClearFilters}
            onMarkAsRead={(id) => state.markAsRead.mutate(id)}
          />
        </CardContent>
      </Card>
    </div>
  );
}
