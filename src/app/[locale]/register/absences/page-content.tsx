"use client";

import { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PublicMemberLookupCard } from "@/modules/appointments/components/PublicMemberLookupCard";
import { AbsenceForm } from "@/modules/absences/components/absence-form";
import { PublicAbsencesView } from "@/modules/absences/components/PublicAbsencesView";
import {
  getPublicMemberSession,
  clearPublicMemberSession,
} from "@/modules/members/utils/publicMemberSession";
import { MemberLookupData } from "@/modules/members/api-client/members";
import { usePublicAbsenceMutations } from "@/modules/absences/hooks/usePublicAbsences";
import { AbsenceFormData } from "@/modules/absences/validations";
import {
  ShieldCheck,
  PlusCircle,
  ListOrdered,
  Palmtree,
} from "lucide-react";

import { toast } from "sonner";

export default function PublicAbsencesPage() {
  const [member, setMember] = useState<MemberLookupData | null>(null);
  const [isInitializing, setIsInitializing] = useState(true);
  const [viewMode, setViewMode] = useState<"portal" | "form">("portal");
  const [currentYear] = useState<number>(() => new Date().getFullYear());

  const { createAbsence, isCreating } = usePublicAbsenceMutations();

  const isStaff = Boolean(member?.is_pastor || member?.is_employee);

  useEffect(() => {
    const activeSession = getPublicMemberSession();
    if (activeSession) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setMember(activeSession);
    }
    setIsInitializing(false);
  }, []);

  const handleLogout = () => {
    clearPublicMemberSession();
    setMember(null);
  };

  const handleFormSubmit = async (data: AbsenceFormData) => {
    if (!member) return;

    if (!isStaff) {
      toast.error("Solo los pastores y empleados pueden registrar solicitudes de ausencia.");
      return;
    }

    await createAbsence.mutateAsync({
      member_id: member.id,
      document_number: member.document_number,
      absentable_type:
        data.absentable_type || (member.is_pastor ? "pastor" : "employee"),
      category: data.category,
      type: data.type,
      start_date: data.start_date,
      end_date: data.end_date,
      days_count: data.days_count,
      is_paid: data.is_paid,
      reason: data.reason || undefined,
      entity_name: data.entity_name || undefined,
      notes: data.notes || undefined,
      certificate: data.certificate || null,
    });

    setViewMode("portal");
  };

  if (isInitializing) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-linear-to-br from-primary/5 via-background to-secondary/5 p-4">
        <div className="text-center space-y-3">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          <p className="text-muted-foreground text-sm font-medium">
            Verificando sesión...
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
            <Palmtree className="h-4 w-4" />
            <span>Gestión de Personal & Membresía</span>
          </div>
          <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl text-primary">
            Solicitud de Ausencias
          </h1>
          <p className="text-lg text-muted-foreground max-w-xl mx-auto">
            Registra tus solicitudes de vacaciones, permisos o incapacidades
            médicas y consulta el historial de tus solicitudes.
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
                      {!isStaff
                        ? "Historial de Ausencias"
                        : viewMode === "form"
                        ? "Nueva Solicitud de Ausencia"
                        : "Mis Solicitudes de Ausencia"}
                    </CardTitle>
                    <CardDescription>
                      Hola{" "}
                      <strong>{member.full_name || member.first_name}</strong>.{" "}
                      {!isStaff
                        ? "Como miembro de la iglesia, puedes consultar el historial de ausencias registradas."
                        : viewMode === "form"
                        ? "Completa los datos para registrar tu solicitud de ausencia."
                        : "Revisa el estado de tus solicitudes o registra una nueva."}
                    </CardDescription>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant={viewMode === "portal" ? "default" : "outline"}
                      size="sm"
                      onClick={() => setViewMode("portal")}
                    >
                      <ListOrdered className="h-4 w-4 mr-1.5" />
                      Mis Solicitudes
                    </Button>
                    {isStaff && (
                      <Button
                        variant={viewMode === "form" ? "default" : "outline"}
                        size="sm"
                        onClick={() => setViewMode("form")}
                      >
                        <PlusCircle className="h-4 w-4 mr-1.5" />
                        Nueva Solicitud
                      </Button>
                    )}
                  </div>
                </div>
              </CardHeader>
              <CardContent className="pt-8 register-member-public">
                {viewMode === "form" && isStaff ? (
                  <AbsenceForm
                    mode="create"
                    isPublic={true}
                    member={member}
                    defaultChurchId={Number(member.church_id) || 1}
                    defaultAbsentableType={
                      member.is_pastor ? "pastor" : "employee"
                    }
                    defaultAbsentableId={Number(
                      member.pastor_id || member.employee_id || member.id
                    )}
                    onSubmitOverride={handleFormSubmit}
                    isSubmittingOverride={isCreating}
                    onCancel={() => setViewMode("portal")}
                  />
                ) : (
                  <PublicAbsencesView
                    member={member}
                    onLogout={handleLogout}
                    onRequestNew={() => {
                      if (isStaff) setViewMode("form");
                    }}
                  />
                )}
              </CardContent>
            </Card>
          </div>
        )}

        <div className="text-center space-y-2 text-xs text-muted-foreground pt-4 border-t border-border/40">
          <div className="flex items-center justify-center gap-1.5 font-medium">
            <ShieldCheck className="h-4 w-4 text-emerald-500" />
            <span>Sistema Seguro de Administración Pastoral y de Personal</span>
          </div>
          <p>
            © {currentYear} Iglesia GraceOS. Todos los derechos reservados.
          </p>
        </div>
      </div>
    </div>
  );
}
