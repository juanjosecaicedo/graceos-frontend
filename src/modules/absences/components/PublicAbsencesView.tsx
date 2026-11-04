"use client";

import { useState } from "react";
import { MemberLookupData } from "@/modules/members/api-client/members";
import {
  usePublicMemberAbsences,
  usePublicAbsenceVacationBalance,
  usePublicAbsenceMutations,
} from "../hooks/usePublicAbsences";
import {
  AbsenceResource,
  AbsenceStatus,
  ABSENCE_CATEGORY_LABELS,
  ABSENCE_TYPE_LABELS,
  ABSENCE_STATUS_LABELS,
} from "../types";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Palmtree,
  Stethoscope,
  Clock,
  CalendarDays,
  FileText,
  AlertCircle,
  CheckCircle2,
  XCircle,
  PlusCircle,
  LogOut,
  Sparkles,
  Building2,
  Phone,
  Mail,
  CreditCard,
  Loader2,
} from "lucide-react";
import { format, parseISO } from "date-fns";
import { es } from "date-fns/locale";
import { useTranslation } from "@/context/i18n-context";
import UserAvatar from "@/components/user-avatar";

interface PublicAbsencesViewProps {
  member: MemberLookupData;
  onLogout: () => void;
  onRequestNew: () => void;
}

export function PublicAbsencesView({
  member,
  onLogout,
  onRequestNew,
}: PublicAbsencesViewProps) {
  const { t } = useTranslation();
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [absenceToCancel, setAbsenceToCancel] = useState<AbsenceResource | null>(
    null
  );

  const isStaff = Boolean(member.is_pastor || member.is_employee);

  const { data: absencesCollection, isLoading } = usePublicMemberAbsences({
    member_id: member.id,
    document_number: member.document_number,
    status: statusFilter === "all" ? undefined : (statusFilter as AbsenceStatus),
  });

  const { data: vacationBalance } = usePublicAbsenceVacationBalance({
    member_id: member.id,
    document_number: member.document_number,
    enabled: isStaff,
  });

  const { cancelAbsence, isCancelling } = usePublicAbsenceMutations();

  const absences = absencesCollection?.data || [];

  const handleConfirmCancel = async () => {
    if (!absenceToCancel) return;
    await cancelAbsence.mutateAsync({
      id: absenceToCancel.id,
      member_id: member.id,
      document_number: member.document_number,
    });
    setAbsenceToCancel(null);
  };

  const getStatusBadge = (status: AbsenceStatus) => {
    switch (status) {
      case "approved":
        return (
          <Badge className="bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30 flex items-center gap-1 font-semibold">
            <CheckCircle2 className="h-3.5 w-3.5" />
            <span>{t(ABSENCE_STATUS_LABELS.approved) || "Aprobada"}</span>
          </Badge>
        );
      case "rejected":
        return (
          <Badge className="bg-destructive/15 text-destructive border-destructive/30 flex items-center gap-1 font-semibold">
            <XCircle className="h-3.5 w-3.5" />
            <span>{t(ABSENCE_STATUS_LABELS.rejected) || "Rechazada"}</span>
          </Badge>
        );
      case "cancelled":
        return (
          <Badge
            variant="outline"
            className="text-muted-foreground border-border flex items-center gap-1 font-medium"
          >
            <Clock className="h-3.5 w-3.5" />
            <span>{t(ABSENCE_STATUS_LABELS.cancelled) || "Cancelada"}</span>
          </Badge>
        );
      case "requested":
      default:
        return (
          <Badge className="bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30 flex items-center gap-1 font-semibold">
            <Clock className="h-3.5 w-3.5 animate-spin" />
            <span>{t(ABSENCE_STATUS_LABELS.requested) || "En Revisión"}</span>
          </Badge>
        );
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "vacation":
        return <Palmtree className="h-5 w-5 text-amber-500" />;
      case "illness":
        return <Stethoscope className="h-5 w-5 text-emerald-500" />;
      default:
        return <Clock className="h-5 w-5 text-blue-500" />;
    }
  };

  const formatDateDisplay = (dateStr?: string) => {
    if (!dateStr) return "";
    try {
      const date = parseISO(dateStr);
      return format(date, "d 'de' MMMM, yyyy", { locale: es });
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="space-y-6">
      {/* Member Profile Banner */}
      <div className="p-5 rounded-2xl border bg-gradient-to-r from-primary/5 via-muted/30 to-background flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start sm:items-center gap-4">
          <UserAvatar
            name={member.full_name || `${member.first_name} ${member.last_name}`}
            color={member.color ?? undefined}
            className="size-12 font-bold text-base shadow-inner shrink-0"
          />
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="font-bold text-lg text-foreground">
                {member.full_name || `${member.first_name} ${member.last_name}`}
              </h3>
              {member.is_pastor && (
                <Badge variant="outline" className="border-primary/40 text-primary text-xs">
                  Pastor
                </Badge>
              )}
              {member.is_employee && (
                <Badge variant="outline" className="border-secondary/60 text-secondary-foreground text-xs">
                  Colaborador
                </Badge>
              )}
              {!isStaff && (
                <Badge variant="outline" className="border-muted-foreground/30 text-muted-foreground text-xs">
                  Miembro
                </Badge>
              )}
            </div>
            <div className="flex items-center gap-3 text-xs text-muted-foreground mt-1 flex-wrap">
              <span className="flex items-center gap-1">
                <CreditCard className="h-3.5 w-3.5" />
                {member.document_number}
              </span>
              {member.email && (
                <span className="flex items-center gap-1">
                  <Mail className="h-3.5 w-3.5" />
                  {member.email}
                </span>
              )}
              {member.phone && (
                <span className="flex items-center gap-1">
                  <Phone className="h-3.5 w-3.5" />
                  {member.phone}
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3 self-end md:self-center">
          {isStaff && vacationBalance && vacationBalance.remaining_days > 0 && (
            <div className="px-3 py-1.5 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-800 dark:text-amber-300 text-xs flex items-center gap-1.5 font-medium">
              <Sparkles className="h-3.5 w-3.5 text-amber-500" />
              <span>
                <strong>{vacationBalance.remaining_days}</strong> días de vacaciones
              </span>
            </div>
          )}
          <Button
            variant="ghost"
            size="sm"
            onClick={onLogout}
            className="text-xs text-muted-foreground hover:text-destructive"
          >
            <LogOut className="h-3.5 w-3.5 mr-1" />
            Salir
          </Button>
        </div>
      </div>

      {/* Non-staff informational banner */}
      {!isStaff && (
        <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-900 dark:text-amber-200 text-sm flex items-start gap-3">
          <AlertCircle className="h-5 w-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="font-semibold text-sm">
              Acceso de Consulta para Miembros
            </p>
            <p className="text-xs text-amber-800/90 dark:text-amber-300/90 leading-relaxed">
              El registro de nuevas solicitudes de ausencias, permisos o vacaciones está reservado únicamente para pastores y colaboradores contratados de la iglesia. Puedes consultar aquí el historial de solicitudes previas si te fueron asignadas.
            </p>
          </div>
        </div>
      )}

      {/* Filter Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b pb-4">
        <Tabs value={statusFilter} onValueChange={setStatusFilter}>
          <TabsList className="bg-muted/50 p-1">
            <TabsTrigger value="all" className="text-xs">
              {t('absences.tabs.all')} ({absencesCollection?.meta?.total ?? absences.length})
            </TabsTrigger>
            <TabsTrigger value="requested" className="text-xs">
              {t('absences.status.requested')}
            </TabsTrigger>
            <TabsTrigger value="approved" className="text-xs">
              {t('absences.status.approved')}
            </TabsTrigger>
            <TabsTrigger value="rejected" className="text-xs">
              {t('absences.status.rejected')}
            </TabsTrigger>
            <TabsTrigger value="cancelled" className="text-xs">
              {t('absences.status.cancelled')}
            </TabsTrigger>
          </TabsList>
        </Tabs>

        {isStaff && (
          <Button
            size="sm"
            onClick={onRequestNew}
            className="font-medium shadow-sm hover:shadow"
          >
            <PlusCircle className="h-4 w-4 mr-1.5" />
            {t('absences.actions.request_absence') || 'New Request'}
          </Button>
        )}
      </div>

      {/* List Content */}
      {isLoading ? (
        <div className="py-16 text-center space-y-3">
          <Loader2 className="h-8 w-8 animate-spin text-primary mx-auto" />
          <p className="text-sm text-muted-foreground">
            {t('common.loading') || 'Loading your absence requests...'}
          </p>
        </div>
      ) : absences.length === 0 ? (
        <div className="py-16 text-center space-y-4 max-w-sm mx-auto">
          <div className="w-16 h-16 rounded-full bg-primary/10 text-primary flex items-center justify-center mx-auto">
            <CalendarDays className="h-8 w-8" />
          </div>
          <div>
            <h4 className="font-semibold text-lg text-foreground">
              {t('absences.public.empty_title') || 'You have no absence requests'}
            </h4>
            <p className="text-sm text-muted-foreground mt-1">
              {statusFilter === "all"
                ? t('absences.public.empty_description_default') || 'You have not submitted any absence or leave requests yet.'
                : t('absences.public.empty_description_filtered', { status: statusFilter }) || `You do not have requests in status "${statusFilter}".`}
            </p>
          </div>
          {isStaff ? (
            <Button onClick={onRequestNew} className="shadow-md">
              <PlusCircle className="h-4 w-4 mr-1.5" />
              {t('absences.public.create_request_button') || 'Create absence request'}
            </Button>
          ) : (
            <p className="text-xs text-muted-foreground italic">
              {t('absences.public.staff_only_message') || 'Request creation is reserved for pastors and church staff.'}
            </p>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {absences.map((absence) => {
            const isRequested = absence.attributes.status === "requested";
            return (
              <Card
                key={absence.id}
                className="overflow-hidden border border-border/70 hover:border-primary/30 transition-all duration-200 shadow-sm hover:shadow-md"
              >
                <div className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-3 flex-1">
                    <div className="flex items-center gap-3 flex-wrap">
                      <div className="p-2 rounded-lg bg-muted/60 shrink-0">
                        {getCategoryIcon(absence.attributes.category)}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="font-bold text-base text-foreground">
                            {absence.attributes.type_label ||
                              t(ABSENCE_TYPE_LABELS[absence.attributes.type]) ||
                              absence.attributes.type}
                          </h4>
                          <span className="text-xs text-muted-foreground">
                            • {absence.attributes.category_label ||
                              t(ABSENCE_CATEGORY_LABELS[absence.attributes.category]) ||
                              absence.attributes.category}
                          </span>
                        </div>
                        <p className="text-xs text-muted-foreground flex items-center gap-1.5 mt-0.5">
                          <CalendarDays className="h-3.5 w-3.5 text-primary" />
                          <span>
                            {formatDateDisplay(absence.attributes.start_date)} -{" "}
                            {formatDateDisplay(absence.attributes.end_date)}
                          </span>
                          <span className="font-semibold text-foreground">
                            ({absence.attributes.days_count}{" "}
                            {absence.attributes.days_count === 1 ? "día" : "días"})
                          </span>
                        </p>
                      </div>
                    </div>

                    {/* Details: Reason, entity, certificates */}
                    {(absence.attributes.reason ||
                      absence.attributes.entity_name ||
                      absence.attributes.certificate_url) && (
                      <div className="bg-muted/30 rounded-lg p-3 text-xs space-y-1.5 mt-2">
                        {absence.attributes.entity_name && (
                          <div className="flex items-center gap-1 text-muted-foreground">
                            <Building2 className="h-3.5 w-3.5 text-primary" />
                            <span>
                              <strong>Entidad:</strong> {absence.attributes.entity_name}
                            </span>
                          </div>
                        )}
                        {absence.attributes.reason && (
                          <p className="text-foreground/90 leading-relaxed">
                            <strong>Motivo:</strong> {absence.attributes.reason}
                          </p>
                        )}
                        {absence.attributes.certificate_url && (
                          <div className="pt-1">
                            <a
                              href={absence.attributes.certificate_url}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 text-primary hover:underline font-semibold"
                            >
                              <FileText className="h-3.5 w-3.5" />
                              <span>
                                Ver comprobante adjunto (
                                {absence.attributes.certificate_name || "Archivo"}
                                )
                              </span>
                            </a>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Rejection reason if rejected */}
                    {absence.attributes.status === "rejected" &&
                      absence.attributes.rejection_reason && (
                        <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-xs space-y-1">
                          <div className="flex items-center gap-1.5 font-semibold">
                            <AlertCircle className="h-4 w-4" />
                            <span>Motivo de Rechazo:</span>
                          </div>
                          <p>{absence.attributes.rejection_reason}</p>
                        </div>
                      )}
                  </div>

                  <div className="flex md:flex-col items-center md:items-end justify-between md:justify-center gap-3 shrink-0 pt-3 md:pt-0 border-t md:border-t-0">
                    <div>{getStatusBadge(absence.attributes.status)}</div>

                    {isRequested && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setAbsenceToCancel(absence)}
                        className="text-xs text-destructive hover:bg-destructive/10 hover:text-destructive border-destructive/30"
                      >
                        <XCircle className="h-3.5 w-3.5 mr-1" />
                        Cancelar
                      </Button>
                    )}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Confirmation Dialog for Cancellation */}
      <AlertDialog
        open={!!absenceToCancel}
        onOpenChange={(open) => !open && setAbsenceToCancel(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-destructive" />
              ¿Cancelar esta solicitud de ausencia?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-sm">
              Esta acción cancelará tu solicitud de ausencia programada del{" "}
              <strong>
                {formatDateDisplay(absenceToCancel?.attributes.start_date)}
              </strong>{" "}
              al{" "}
              <strong>
                {formatDateDisplay(absenceToCancel?.attributes.end_date)}
              </strong>
              . Podrás crear una nueva solicitud en cualquier momento.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isCancelling}>Volver</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmCancel}
              disabled={isCancelling}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {isCancelling ? (
                <span className="flex items-center gap-1.5">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Cancelando...
                </span>
              ) : (
                "Sí, Cancelar Solicitud"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
