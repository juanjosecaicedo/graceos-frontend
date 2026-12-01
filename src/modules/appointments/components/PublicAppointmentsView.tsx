"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ListOrdered, PlusCircle } from "lucide-react";
import { useTranslation } from "@/context/i18n-context";
import { MemberLookupData } from "@/modules/members/api-client/members";
import { usePublicAppointmentsViewState } from "../hooks/usePublicAppointmentsViewState";
import { PublicMemberProfileHeader } from "./public-member-profile-header";
import { PublicAppointmentsList } from "./public-appointments-list";
import { PublicAppointmentBookingForm } from "./public-appointment-booking-form";
import { PublicCancelDialog } from "./public-cancel-dialog";

interface Props {
  member: MemberLookupData;
  onLogout: () => void;
}

export function PublicAppointmentsView({ member, onLogout }: Props) {
  const { t, locale } = useTranslation();
  const state = usePublicAppointmentsViewState(member, t, locale);

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6 animate-in fade-in duration-500">
      <PublicMemberProfileHeader member={member} onLogout={onLogout} t={t} />

      <Card className="border-none shadow-2xl bg-background/95 backdrop-blur-md">
        <Tabs value={state.activeTab} onValueChange={state.setActiveTab} className="w-full">
          <CardHeader className="border-b bg-muted/20 pb-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <CardTitle className="text-2xl font-bold">{t("appointments.public.portal_title")}</CardTitle>
                <CardDescription className="text-sm mt-1">{t("appointments.public.portal_description")}</CardDescription>
              </div>
              <TabsList className="grid grid-cols-2 w-full sm:w-auto h-11 p-1 bg-muted/60">
                <TabsTrigger value="list" className="flex items-center gap-2 text-sm font-medium">
                  <ListOrdered className="h-4 w-4" />{t("appointments.public.my_appointments")} ({state.appointments.length})
                </TabsTrigger>
                <TabsTrigger value="create" className="flex items-center gap-2 text-sm font-medium">
                  <PlusCircle className="h-4 w-4" />{t("appointments.public.book_appointment")}
                </TabsTrigger>
              </TabsList>
            </div>
          </CardHeader>
          <CardContent className="p-6">
            <TabsContent value="list" className="mt-0 space-y-4">
              <PublicAppointmentsList
                appointments={state.appointments}
                isLoading={state.isLoadingAppointments}
                onBookFirst={() => state.setActiveTab("create")}
                onCancel={(id) => state.setCancellingId(id)}
                formatDate={state.formatDate}
                getStatusBadge={state.getStatusBadge}
                t={t}
              />
            </TabsContent>
            <TabsContent value="create" className="mt-0">
              <PublicAppointmentBookingForm
                categories={state.categories}
                selectedCategory={state.selectedCategory} setSelectedCategory={state.setSelectedCategory}
                type={state.type} setType={state.setType}
                scheduledDate={state.scheduledDate} setScheduledDate={state.setScheduledDate}
                scheduledTime={state.scheduledTime} setScheduledTime={state.setScheduledTime}
                location={state.location} setLocation={state.setLocation}
                meetingLink={state.meetingLink} setMeetingLink={state.setMeetingLink}
                notes={state.notes} setNotes={state.setNotes}
                availableSlots={state.availableSlots}
                isLoadingSlots={state.isLoadingSlots}
                isCreating={state.isCreating}
                todayStr={state.todayStr}
                onSubmit={state.handleCreateSubmit}
                t={t}
              />
            </TabsContent>
          </CardContent>
        </Tabs>
      </Card>

      <PublicCancelDialog
        appointmentId={state.cancellingId}
        onOpenChange={(open) => !open && state.setCancellingId(null)}
        onConfirm={state.handleConfirmCancel}
        isCancelling={state.isCancelling}
        t={t}
      />
    </div>
  );
}
