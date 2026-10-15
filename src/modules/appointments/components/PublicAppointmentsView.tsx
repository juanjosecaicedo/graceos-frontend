"use client";

import { useEffect, useState } from "react";
import { MemberLookupData } from "@/modules/members/api-client/members";
import {
  usePublicMemberAppointments,
  usePublicCategories,
  usePublicAvailableSlots,
  usePublicAppointmentMutations,
} from "../hooks/usePublicAppointments";
import {
  AppointmentStatus,
  AppointmentType,
  AppointmentResource,
} from "../types";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import UserAvatar from "@/components/user-avatar";
import { useTranslation } from "@/context/i18n-context";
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
  Calendar,
  Clock,
  MapPin,
  Video,
  PlusCircle,
  ListOrdered,
  LogOut,
  XCircle,
  FileText,
  CalendarCheck,
  Building2,
  Phone,
  Mail,
  CreditCard,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import confetti from "canvas-confetti";

interface PublicAppointmentsViewProps {
  member: MemberLookupData;
  onLogout: () => void;
}

const DEFAULT_TIME_SLOTS = [
  "08:00",
  "08:30",
  "09:00",
  "09:30",
  "10:00",
  "10:30",
  "11:00",
  "11:30",
  "14:00",
  "14:30",
  "15:00",
  "15:30",
  "16:00",
  "16:30",
  "17:00",
];

export function PublicAppointmentsView({
  member,
  onLogout,
}: PublicAppointmentsViewProps) {
  const { t, locale } = useTranslation();
  const [activeTab, setActiveTab] = useState<string>("list");

  // Query appointments
  const { data: appointmentsData, isLoading: isLoadingAppointments } =
    usePublicMemberAppointments({
      member_id: member.id,
      document_number: member.document_number,
    });

  // Form states
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [type, setType] = useState<AppointmentType>("in_person");
  const [scheduledDate, setScheduledDate] = useState<string>("");
  const [scheduledTime, setScheduledTime] = useState<string>("");
  const [notes, setNotes] = useState<string>("");
  const [location, setLocation] = useState<string>("");
  const [meetingLink, setMeetingLink] = useState<string>("");

  // Available slots for selected date
  const { data: slotsData, isLoading: isLoadingSlots } =
    usePublicAvailableSlots(scheduledDate);
  const { data: categoriesData } = usePublicCategories();
  const { createAppointment, cancelAppointment, isCreating, isCancelling } =
    usePublicAppointmentMutations();

  // Cancellation modal state
  const [cancellingAppointmentId, setCancellingAppointmentId] = useState<
    string | number | null
  >(null);

  const categories = categoriesData?.data || [];
  const appointments: AppointmentResource[] = appointmentsData?.data || [];
  const bookedSlots: string[] = slotsData?.data?.booked || [];

  // Filter out booked slots if available
  const availableSlots = DEFAULT_TIME_SLOTS.filter(
    (slot) => !bookedSlots.includes(slot),
  );

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedCategory || !scheduledDate || !scheduledTime) {
      return;
    }

    const scheduledAtFull = `${scheduledDate}T${scheduledTime}:00Z`;

    await createAppointment.mutateAsync({
      member_id: member.id,
      appointment_category_id: selectedCategory,
      type,
      scheduled_at: scheduledAtFull,
      notes,
      location: type === "in_person" ? location : undefined,
      meeting_link: type === "virtual" ? meetingLink : undefined,
    });

    // Reset form
    setSelectedCategory("");
    setScheduledDate("");
    setScheduledTime("");
    setNotes("");
    setLocation("");
    setMeetingLink("");

    // Confetti effect
    try {
      confetti({
        particleCount: 80,
        spread: 60,
        origin: { y: 0.6 },
      });
    } catch {
      // Ignore confetti errors if canvas fails
    }

    // Switch to list view
    setActiveTab("list");
  };

  const handleConfirmCancel = async () => {
    if (!cancellingAppointmentId) return;

    await cancelAppointment.mutateAsync({
      id: cancellingAppointmentId,
      documentNumber: member.document_number,
    });
    setCancellingAppointmentId(null);
  };

  const getStatusBadge = (status: AppointmentStatus, label?: string) => {
    switch (status) {
      case "confirmed":
        return (
          <Badge className="bg-emerald-500 hover:bg-emerald-600 text-white">
            {label || t("appointments.status.confirmed") || "Confirmada"}
          </Badge>
        );
      case "completed":
        return (
          <Badge className="bg-blue-500 hover:bg-blue-600 text-white">
            {label || t("appointments.status.completed") || "Completada"}
          </Badge>
        );
      case "pending":
        return (
          <Badge className="bg-amber-500 hover:bg-amber-600 text-white">
            {label || t("appointments.status.pending") || "Pendiente"}
          </Badge>
        );
      case "cancelled":
        return (
          <Badge
            variant="secondary"
            className="bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300"
          >
            {label || t("appointments.status.cancelled") || "Cancelada"}
          </Badge>
        );
      case "rejected":
        return (
          <Badge variant="destructive">
            {label || t("appointments.status.rejected") || "Rechazada"}
          </Badge>
        );
      case "absent":
        return (
          <Badge variant="destructive" className="bg-rose-600">
            {label || t("appointments.status.absent") || "Ausente"}
          </Badge>
        );
      default:
        return <Badge variant="outline">{label || status}</Badge>;
    }
  };

  const formatDate = (dateString: string) => {
    try {
      const d = new Date(dateString);
      return d.toLocaleDateString(locale === "es" ? "es-ES" : "en-US", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return dateString;
    }
  };

  // Calculate today's date in YYYY-MM-DD for min attribute
  const [todayStr, setTodayStr] = useState<string>("");
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setTodayStr(new Date().toISOString().split("T")[0]);
  }, []);

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6 animate-in fade-in duration-500">
      {/* Member Profile Header Card */}
      <Card className="border-none shadow-xl bg-background/95 backdrop-blur-md overflow-hidden">
        <div className="h-2 bg-gradient-to-r from-primary via-secondary to-primary" />
        <CardContent className="p-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <UserAvatar
                name={
                  member.full_name || `${member.first_name} ${member.last_name}`
                }
                className="h-14 w-14 border-2 border-primary/20 shadow-md text-xl"
              />
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-xl font-bold text-foreground">
                    {member.full_name ||
                      `${member.first_name} ${member.last_name}`}
                  </h2>
                  <Badge
                    variant="outline"
                    className="text-xs bg-primary/5 text-primary border-primary/20"
                  >
                    {t("appointments.public.registered_member") ||
                      "Miembro Registrado"}
                  </Badge>
                </div>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground mt-1">
                  <span className="flex items-center gap-1">
                    <CreditCard className="h-3.5 w-3.5" />
                    Doc: {member.document_number}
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

            <Button
              variant="outline"
              size="sm"
              onClick={onLogout}
              className="text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors shrink-0"
            >
              <LogOut className="h-4 w-4 mr-2" />
              {t("appointments.public.change_user") || "Cambiar de usuario"}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Main Tabs Card */}
      <Card className="border-none shadow-2xl bg-background/95 backdrop-blur-md">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <CardHeader className="border-b bg-muted/20 pb-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <CardTitle className="text-2xl font-bold">
                  {t("appointments.public.portal_title") || "Portal de Citas"}
                </CardTitle>
                <CardDescription className="text-sm mt-1">
                  {t("appointments.public.portal_description") ||
                    "Agende nuevas citas pastorales o consulte el historial de sus solicitudes."}
                </CardDescription>
              </div>

              <TabsList className="grid grid-cols-2 w-full sm:w-auto h-11 p-1 bg-muted/60">
                <TabsTrigger
                  value="list"
                  className="flex items-center gap-2 text-sm font-medium"
                >
                  <ListOrdered className="h-4 w-4" />
                  {t("appointments.public.my_appointments") || "Mis Citas"} (
                  {appointments.length})
                </TabsTrigger>
                <TabsTrigger
                  value="create"
                  className="flex items-center gap-2 text-sm font-medium"
                >
                  <PlusCircle className="h-4 w-4" />
                  {t("appointments.public.book_appointment") || "Agendar Cita"}
                </TabsTrigger>
              </TabsList>
            </div>
          </CardHeader>

          <CardContent className="p-6">
            {/* Tab 1: Mis Citas */}
            <TabsContent value="list" className="mt-0 space-y-4">
              {isLoadingAppointments ? (
                <div className="py-12 text-center space-y-3">
                  <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
                  <p className="text-muted-foreground">
                    {t("appointments.public.loading_appointments") ||
                      "Cargando tus citas..."}
                  </p>
                </div>
              ) : appointments.length === 0 ? (
                <div className="py-12 text-center space-y-4 border-2 border-dashed rounded-xl p-8 bg-muted/10">
                  <div className="mx-auto bg-primary/10 w-12 h-12 rounded-full flex items-center justify-center text-primary">
                    <CalendarCheck className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-foreground">
                      {t("appointments.public.empty_title") ||
                        "No tienes citas registradas"}
                    </h3>
                    <p className="text-sm text-muted-foreground max-w-md mx-auto mt-1">
                      {t("appointments.public.empty_description") ||
                        "Aún no has agendado ninguna cita. Puedes programar una cita pastoral o de consejería completando el formulario."}
                    </p>
                  </div>
                  <Button
                    onClick={() => setActiveTab("create")}
                    className="gap-2"
                  >
                    <PlusCircle className="h-4 w-4" />
                    {t("appointments.public.book_first_appointment") ||
                      "Agendar mi primera cita"}
                  </Button>
                </div>
              ) : (
                <div className="space-y-4">
                  {appointments.map((apt) => {
                    const attr = apt.attributes;
                    const category = attr.category?.data?.attributes;
                    const canCancel =
                      attr.status === "pending" || attr.status === "confirmed";

                    return (
                      <Card
                        key={apt.id}
                        className="border border-border/60 hover:border-primary/40 transition-all shadow-xs hover:shadow-md overflow-hidden"
                      >
                        <CardContent className="p-5">
                          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                            <div className="space-y-2 flex-1">
                              <div className="flex flex-wrap items-center gap-2">
                                {getStatusBadge(attr.status, attr.status_label)}
                                {category && (
                                  <Badge
                                    variant="outline"
                                    style={{
                                      borderColor: category.color,
                                      color: category.color,
                                      backgroundColor: `${category.color}15`,
                                    }}
                                    className="font-medium"
                                  >
                                    {category.name}
                                  </Badge>
                                )}
                                <Badge
                                  variant="secondary"
                                  className="flex items-center gap-1 text-xs"
                                >
                                  {attr.type === "virtual" ? (
                                    <>
                                      <Video className="h-3 w-3 text-blue-500" />{" "}
                                      {t("appointments.form.virtual") ||
                                        "Virtual"}
                                    </>
                                  ) : (
                                    <>
                                      <MapPin className="h-3 w-3 text-emerald-500" />{" "}
                                      {t("appointments.form.in_person") ||
                                        "Presencial"}
                                    </>
                                  )}
                                </Badge>
                              </div>

                              <div className="flex items-center gap-2 text-foreground font-semibold text-base">
                                <Calendar className="h-4 w-4 text-primary shrink-0" />
                                <span>{formatDate(attr.scheduled_at)}</span>
                              </div>

                              {attr.location && (
                                <div className="flex items-start gap-2 text-sm text-muted-foreground">
                                  <MapPin className="h-4 w-4 text-muted-foreground shrink-0 mt-0.5" />
                                  <span>{attr.location}</span>
                                </div>
                              )}

                              {attr.meeting_link && (
                                <div className="flex items-center gap-2 text-sm">
                                  <Video className="h-4 w-4 text-blue-500 shrink-0" />
                                  <a
                                    href={attr.meeting_link}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="text-blue-600 underline font-medium hover:text-blue-800"
                                  >
                                    {t(
                                      "appointments.public.online_meeting_link",
                                    ) || "Enlace de reunión online"}
                                  </a>
                                </div>
                              )}

                              {attr.notes && (
                                <div className="flex items-start gap-2 text-xs text-muted-foreground bg-muted/30 p-2.5 rounded-md mt-2">
                                  <FileText className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                                  <span>{attr.notes}</span>
                                </div>
                              )}

                              {attr.rejection_reason && (
                                <div className="flex items-start gap-2 text-xs text-destructive bg-destructive/10 p-2.5 rounded-md mt-2">
                                  <AlertCircle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                                  <span>
                                    <strong>
                                      {t(
                                        "appointments.public.rejection_reason_prefix",
                                      ) || "Motivo de rechazo:"}
                                    </strong>{" "}
                                    {attr.rejection_reason}
                                  </span>
                                </div>
                              )}
                            </div>

                            {canCancel && (
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() =>
                                  setCancellingAppointmentId(apt.id)
                                }
                                className="text-destructive hover:bg-destructive/10 hover:text-destructive shrink-0 border-destructive/30"
                              >
                                <XCircle className="h-4 w-4 mr-1.5" />
                                {t(
                                  "appointments.public.cancel_appointment_button",
                                ) || "Cancelar Cita"}
                              </Button>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              )}
            </TabsContent>

            {/* Tab 2: Agendar Cita */}
            <TabsContent value="create" className="mt-0">
              <form
                onSubmit={handleCreateSubmit}
                className="space-y-6 max-w-2xl mx-auto"
              >
                <div className="space-y-2">
                  <Label htmlFor="category" className="text-sm font-semibold">
                    {t("appointments.form.category_label") ||
                      "Categoría de la Cita *"}
                  </Label>
                  <Select
                    value={selectedCategory}
                    onValueChange={setSelectedCategory}
                    required
                  >
                    <SelectTrigger id="category" className="h-11">
                      <SelectValue
                        placeholder={
                          t("appointments.form.category_placeholder") ||
                          "Seleccione una categoría..."
                        }
                      />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map((cat) => (
                        <SelectItem key={cat.id} value={String(cat.id)}>
                          <div className="flex items-center gap-2">
                            <span
                              className="h-3 w-3 rounded-full shrink-0"
                              style={{
                                backgroundColor:
                                  cat.attributes.color || "#3b82f6",
                              }}
                            />
                            <span className="font-medium">
                              {cat.attributes.name}
                            </span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label className="text-sm font-semibold">
                    {t("appointments.public.modality_label") ||
                      "Modalidad de Atención *"}
                  </Label>
                  <div className="grid grid-cols-2 gap-4">
                    <button
                      type="button"
                      onClick={() => setType("in_person")}
                      className={`flex flex-col items-center justify-center p-4 rounded-xl border-2 transition-all gap-2 ${
                        type === "in_person"
                          ? "border-primary bg-primary/5 text-primary font-semibold shadow-xs"
                          : "border-border hover:border-muted-foreground/40 text-muted-foreground"
                      }`}
                    >
                      <Building2 className="h-6 w-6" />
                      <span className="text-sm">
                        {t("appointments.form.in_person") || "Presencial"}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setType("virtual")}
                      className={`flex flex-col items-center justify-center p-4 rounded-xl border-2 transition-all gap-2 ${
                        type === "virtual"
                          ? "border-primary bg-primary/5 text-primary font-semibold shadow-xs"
                          : "border-border hover:border-muted-foreground/40 text-muted-foreground"
                      }`}
                    >
                      <Video className="h-6 w-6" />
                      <span className="text-sm">
                        {t("appointments.public.virtual_online") ||
                          "Virtual (Online)"}
                      </span>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="date" className="text-sm font-semibold">
                      {t("appointments.form.scheduled_at_label") ||
                        "Fecha de la Cita *"}
                    </Label>
                    <div className="relative">
                      <Calendar className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="date"
                        type="date"
                        min={todayStr}
                        value={scheduledDate}
                        onChange={(e) => {
                          setScheduledDate(e.target.value);
                          setScheduledTime("");
                        }}
                        className="pl-10 h-11"
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="time" className="text-sm font-semibold">
                      {t("appointments.public.available_slot_label") ||
                        "Horario Disponible *"}
                    </Label>
                    <Select
                      value={scheduledTime}
                      onValueChange={setScheduledTime}
                      disabled={!scheduledDate || isLoadingSlots}
                      required
                    >
                      <SelectTrigger id="time" className="h-11">
                        <Clock className="h-4 w-4 mr-2 text-muted-foreground" />
                        <SelectValue
                          placeholder={
                            !scheduledDate
                              ? t("appointments.public.select_date_first") ||
                                "Seleccione fecha primero"
                              : t(
                                  "appointments.public.select_slot_placeholder",
                                ) || "Seleccionar horario..."
                          }
                        />
                      </SelectTrigger>
                      <SelectContent>
                        {availableSlots.length === 0 ? (
                          <SelectItem value="none" disabled>
                            {t("appointments.public.no_slots_available") ||
                              "Sin horarios disponibles"}
                          </SelectItem>
                        ) : (
                          availableSlots.map((slot) => (
                            <SelectItem key={slot} value={slot}>
                              {slot} hrs
                            </SelectItem>
                          ))
                        )}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {type === "in_person" ? (
                  <div className="space-y-2">
                    <Label htmlFor="location" className="text-sm font-semibold">
                      {t("appointments.form.location_label") ||
                        "Dirección / Lugar de la Cita (Opcional)"}
                    </Label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="location"
                        type="text"
                        placeholder={
                          t("appointments.form.location_placeholder") ||
                          "Ej. Sede Principal - Oficina Pastoral / Mi Domicilio"
                        }
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                        className="pl-10 h-11"
                      />
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <Label
                      htmlFor="meeting_link"
                      className="text-sm font-semibold"
                    >
                      {t("appointments.form.meeting_link_label") ||
                        "Enlace de Reunión (Google Meet / Zoom - Opcional)"}
                    </Label>
                    <div className="relative">
                      <Video className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="meeting_link"
                        type="url"
                        placeholder={
                          t("appointments.form.meeting_link_placeholder") ||
                          "https://meet.google.com/xyz-abc-def"
                        }
                        value={meetingLink}
                        onChange={(e) => setMeetingLink(e.target.value)}
                        className="pl-10 h-11"
                      />
                    </div>
                  </div>
                )}

                <div className="space-y-2">
                  <Label htmlFor="notes" className="text-sm font-semibold">
                    {t("appointments.form.notes_label") ||
                      "Motivo / Notas adicionales (Opcional)"}
                  </Label>
                  <Textarea
                    id="notes"
                    placeholder={
                      t("appointments.form.notes_placeholder") ||
                      "Describe brevemente el motivo de tu solicitud o peticiones específicas..."
                    }
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    rows={3}
                    className="resize-none"
                  />
                </div>

                <Button
                  type="submit"
                  size="lg"
                  className="w-full h-12 text-base font-semibold shadow-md hover:shadow-lg transition-all"
                  disabled={
                    isCreating ||
                    !selectedCategory ||
                    !scheduledDate ||
                    !scheduledTime
                  }
                >
                  {isCreating ? (
                    <span className="flex items-center gap-2">
                      <span className="h-4 w-4 rounded-full border-2 border-primary-foreground border-t-transparent animate-spin" />
                      {t("appointments.public.processing") ||
                        "Procesando solicitud..."}
                    </span>
                  ) : (
                    <span className="flex items-center justify-center gap-2">
                      {t("appointments.public.confirm_and_book") ||
                        "Confirmar y Agendar Cita"}
                      <CheckCircle2 className="h-5 w-5" />
                    </span>
                  )}
                </Button>
              </form>
            </TabsContent>
          </CardContent>
        </Tabs>
      </Card>

      {/* Confirmation Dialog for Cancel */}
      <AlertDialog
        open={Boolean(cancellingAppointmentId)}
        onOpenChange={(open) => !open && setCancellingAppointmentId(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="text-xl font-bold">
              {t("appointments.public.cancel_dialog_title") ||
                "¿Cancelar esta cita?"}
            </AlertDialogTitle>
            <AlertDialogDescription className="text-sm text-muted-foreground mt-2">
              {t("appointments.public.cancel_dialog_description") ||
                "¿Estás seguro de que deseas cancelar la solicitud de esta cita? Esta acción no se puede deshacer."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="mt-4">
            <AlertDialogCancel disabled={isCancelling}>
              {t("appointments.public.back") || "Volver"}
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmCancel}
              disabled={isCancelling}
              className="bg-destructive hover:bg-destructive/90 text-destructive-foreground"
            >
              {isCancelling
                ? t("appointments.public.cancelling") || "Cancelando..."
                : t("appointments.public.confirm_cancel") ||
                  "Sí, cancelar cita"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
