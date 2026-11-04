"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/context/i18n-context";
import { PublicMemberLookupCard } from "@/modules/appointments/components/PublicMemberLookupCard";
import AppointmentPublicForm, {
  appointmentPublicFormSchema,
} from "@/modules/appointments/components/appointment-public-form";
import { PublicAppointmentsView } from "@/modules/appointments/components/PublicAppointmentsView";
import {
  getPublicMemberSession,
  clearPublicMemberSession,
} from "@/modules/members/utils/publicMemberSession";
import { MemberLookupData } from "@/modules/members/api-client/members";
import { usePublicAppointmentMutations } from "@/modules/appointments/hooks/usePublicAppointments";
import {
  CalendarCheck,
  ShieldCheck,
  PlusCircle,
  ListOrdered,
} from "lucide-react";

export default function AppointmentPage() {
  const { t } = useTranslation();
  const [member, setMember] = useState<MemberLookupData | null>(null);
  const [isInitializing, setIsInitializing] = useState(true);
  const [viewMode, setViewMode] = useState<"portal" | "form">("portal");
  const [currentYear, setCurrentYear] = useState<number>(2026);

  const { createAppointment, isCreating } = usePublicAppointmentMutations();

  useEffect(() => {
    setCurrentYear(new Date().getFullYear());
    const activeSession = getPublicMemberSession();
    if (activeSession) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setMember(activeSession);
    }
    setIsInitializing(false);
  }, []);

  const form = useForm<z.infer<typeof appointmentPublicFormSchema>>({
    resolver: zodResolver(appointmentPublicFormSchema),
    defaultValues: {
      type: "in_person",
      member_id: member?.id || "",
      appointment_category_id: "",
      scheduled_at: "",
      notes: "",
      location: "",
      meeting_link: "",
    },
  });

  useEffect(() => {
    if (member?.id) {
      form.setValue("member_id", member.id);
    }
  }, [member, form]);

  const handleLogout = () => {
    clearPublicMemberSession();
    setMember(null);
  };

  const handleFormSubmit = async (
    data: z.infer<typeof appointmentPublicFormSchema>,
  ) => {
    if (!member) return;

    await createAppointment.mutateAsync({
      member_id: member.id,
      appointment_category_id: data.appointment_category_id,
      type: data.type,
      scheduled_at: data.scheduled_at,
      notes: data.notes,
      location: data.type === "in_person" ? data.location : undefined,
      meeting_link: data.type === "virtual" ? data.meeting_link : undefined,
    });

    form.reset({
      type: "in_person",
      member_id: member.id,
      appointment_category_id: "",
      scheduled_at: "",
      notes: "",
      location: "",
      meeting_link: "",
    });

    setViewMode("portal");
  };

  if (isInitializing) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-linear-to-br from-primary/5 via-background to-secondary/5 p-4">
        <div className="text-center space-y-3">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          <p className="text-muted-foreground text-sm font-medium">
            {t("register.appointments.loading.session")}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-start bg-linear-to-br from-primary/5 via-background to-secondary/5 p-4 py-10 sm:py-16">
      <div className="w-full max-w-4xl space-y-8">
        <div className="text-center space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-semibold tracking-wide uppercase">
            <CalendarCheck className="h-4 w-4" />
            <span>{t("register.appointments.badge")}</span>
          </div>
          <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl text-primary">
            {t("register.appointments.title")}
          </h1>
          <p className="text-lg text-muted-foreground max-w-xl mx-auto">
            {t("register.appointments.description")}
          </p>
        </div>

        {!member ? (
          <PublicMemberLookupCard onSuccess={(data) => setMember(data)} />
        ) : (
          <div className="space-y-6">
            <Card className="border-none shadow-2xl bg-background/95 backdrop-blur-md">
              <CardHeader className="border-b bg-muted/30 pb-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <CardTitle className="text-2xl">
                      {t("register.appointments.card.title")}
                    </CardTitle>
                    <CardDescription>
                      {t("register.appointments.card.greeting", { name: member.full_name || member.first_name })}{" "}
                      {t("register.appointments.card.message")}
                    </CardDescription>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant={viewMode === "portal" ? "default" : "outline"}
                      size="sm"
                      onClick={() => setViewMode("portal")}
                    >
                      <ListOrdered className="h-4 w-4 mr-1.5" />
                      {t("register.appointments.actions.portal")}
                    </Button>
                    <Button
                      variant={viewMode === "form" ? "default" : "outline"}
                      size="sm"
                      onClick={() => setViewMode("form")}
                    >
                      <PlusCircle className="h-4 w-4 mr-1.5" />
                      {t("register.appointments.actions.new")}
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="pt-8 register-member-public">
                {viewMode === "form" ? (
                  <AppointmentPublicForm
                    form={form}
                    member_id={member.id}
                    onSubmit={handleFormSubmit}
                    isSubmitting={isCreating}
                  />
                ) : (
                  <PublicAppointmentsView
                    member={member}
                    onLogout={handleLogout}
                  />
                )}
              </CardContent>
            </Card>
          </div>
        )}

        <div className="text-center space-y-2 text-xs text-muted-foreground pt-4 border-t border-border/40">
          <div className="flex items-center justify-center gap-1.5 font-medium">
            <ShieldCheck className="h-4 w-4 text-emerald-500" />
            <span>{t("register.appointments.footer.security")}</span>
          </div>
          <p>
            © {currentYear} {t("register.appointments.footer.company")}. {t("register.appointments.footer.rights")}
          </p>
        </div>
      </div>
    </div>
  );
}
