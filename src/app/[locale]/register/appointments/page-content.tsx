"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/context/i18n-context";
import { PublicMemberLookupCard } from "@/modules/appointments/components/PublicMemberLookupCard";
import AppointmentPublicForm from "@/modules/appointments/components/appointment-public-form";
import { PublicAppointmentsView } from "@/modules/appointments/components/PublicAppointmentsView";
import { ListOrdered, PlusCircle } from "lucide-react";
import { RegisterAppointmentHeader } from "./register-appointment-header";
import { RegisterAppointmentFooter } from "./register-appointment-footer";
import { useRegisterAppointmentState } from "./useRegisterAppointmentState";

export default function AppointmentPage() {
  const { t } = useTranslation();
  const s = useRegisterAppointmentState();

  if (s.isInitializing) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-linear-to-br from-primary/5 via-background to-secondary/5 p-4">
        <div className="text-center space-y-3">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          <p className="text-muted-foreground text-sm font-medium">{t("register.appointments.loading.session")}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-start bg-linear-to-br from-primary/5 via-background to-secondary/5 p-4 py-10 sm:py-16">
      <div className="w-full max-w-4xl space-y-8">
        <RegisterAppointmentHeader t={t} />

        {!s.member ? (
          <PublicMemberLookupCard onSuccess={(data) => s.setMember(data)} />
        ) : (
          <div className="space-y-6">
            <Card className="border-none shadow-2xl bg-background/95 backdrop-blur-md">
              <CardHeader className="border-b bg-muted/30 pb-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <CardTitle className="text-2xl">{t("register.appointments.card.title")}</CardTitle>
                    <CardDescription>
                      {t("register.appointments.card.greeting", { name: s.member.full_name || s.member.first_name })}{" "}
                      {t("register.appointments.card.message")}
                    </CardDescription>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button variant={s.viewMode === "portal" ? "default" : "outline"} size="sm" onClick={() => s.setViewMode("portal")}>
                      <ListOrdered className="h-4 w-4 mr-1.5" />{t("register.appointments.actions.portal")}
                    </Button>
                    <Button variant={s.viewMode === "form" ? "default" : "outline"} size="sm" onClick={() => s.setViewMode("form")}>
                      <PlusCircle className="h-4 w-4 mr-1.5" />{t("register.appointments.actions.new")}
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="pt-8 register-member-public">
                {s.viewMode === "form" ? (
                  <AppointmentPublicForm form={s.form} member_id={s.member.id} onSubmit={s.handleFormSubmit} isSubmitting={s.isCreating} />
                ) : (
                  <PublicAppointmentsView member={s.member} onLogout={s.handleLogout} />
                )}
              </CardContent>
            </Card>
          </div>
        )}

        <RegisterAppointmentFooter currentYear={s.currentYear} t={t} />
      </div>
    </div>
  );
}
