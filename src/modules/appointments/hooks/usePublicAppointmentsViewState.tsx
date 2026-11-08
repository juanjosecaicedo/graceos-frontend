"use client";

import { useState } from "react";
import confetti from "canvas-confetti";
import { MemberLookupData } from "@/modules/members/api-client/members";
import {
  usePublicMemberAppointments,
  usePublicCategories,
  usePublicAvailableSlots,
  usePublicAppointmentMutations,
} from "./usePublicAppointments";
import { AppointmentStatus, AppointmentType, AppointmentResource } from "../types";
import { Badge } from "@/components/ui/badge";

const DEFAULT_TIME_SLOTS = [
  "08:00", "08:30", "09:00", "09:30", "10:00", "10:30", "11:00", "11:30",
  "14:00", "14:30", "15:00", "15:30", "16:00", "16:30", "17:00",
];

export function usePublicAppointmentsViewState(
  member: MemberLookupData,
  t: (key: string) => string,
  locale: string,
) {
  const [activeTab, setActiveTab] = useState<string>("list");
  const [selectedCategory, setSelectedCategory] = useState<string>(""); const [type, setType] = useState<AppointmentType>("in_person");
  const [scheduledDate, setScheduledDate] = useState<string>(""); const [scheduledTime, setScheduledTime] = useState<string>("");
  const [notes, setNotes] = useState<string>(""); const [location, setLocation] = useState<string>(""); const [meetingLink, setMeetingLink] = useState<string>("");
  const [cancellingId, setCancellingId] = useState<string | number | null>(null);
  const todayStr = new Date().toISOString().split("T")[0];

  const { data: appointmentsData, isLoading: isLoadingAppointments } =
    usePublicMemberAppointments({ member_id: member.id, document_number: member.document_number });
  const { data: slotsData, isLoading: isLoadingSlots } = usePublicAvailableSlots(scheduledDate);
  const { data: categoriesData } = usePublicCategories();
  const { createAppointment, cancelAppointment, isCreating, isCancelling } =
    usePublicAppointmentMutations();

  const categories = categoriesData?.data || [];
  const appointments: AppointmentResource[] = appointmentsData?.data || [];
  const bookedSlots: string[] = slotsData?.data?.booked || [];
  const availableSlots = DEFAULT_TIME_SLOTS.filter((s) => !bookedSlots.includes(s));

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCategory || !scheduledDate || !scheduledTime) return;
    await createAppointment.mutateAsync({
      member_id: member.id, appointment_category_id: selectedCategory, type,
      scheduled_at: `${scheduledDate}T${scheduledTime}:00Z`, notes,
      location: type === "in_person" ? location : undefined,
      meeting_link: type === "virtual" ? meetingLink : undefined,
    });
    setSelectedCategory(""); setScheduledDate(""); setScheduledTime("");
    setNotes(""); setLocation(""); setMeetingLink("");
    try { confetti({ particleCount: 80, spread: 60, origin: { y: 0.6 } }); } catch {}
    setActiveTab("list");
  };

  const handleConfirmCancel = async () => {
    if (!cancellingId) return;
    await cancelAppointment.mutateAsync({ id: cancellingId, documentNumber: member.document_number });
    setCancellingId(null);
  };

  const getStatusBadge = (status: AppointmentStatus, label?: string) => {
    const map: Record<string, { cls: string; v?: "secondary" | "destructive" | "outline" }> = {
      confirmed: { cls: "bg-emerald-500 hover:bg-emerald-600 text-white" },
      completed: { cls: "bg-blue-500 hover:bg-blue-600 text-white" },
      pending: { cls: "bg-amber-500 hover:bg-amber-600 text-white" },
      cancelled: { cls: "bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300", v: "secondary" },
      rejected: { cls: "", v: "destructive" },
      absent: { cls: "bg-rose-600", v: "destructive" },
    };
    const c = map[status];
    return <Badge variant={c?.v} className={c?.cls}>{label || t(`appointments.status.${status}`) || status}</Badge>;
  };

  const formatDate = (dateString: string) => {
    try {
      return new Date(dateString).toLocaleDateString(locale === "es" ? "es-ES" : "en-US", {
        weekday: "long", year: "numeric", month: "long", day: "numeric", hour: "2-digit", minute: "2-digit",
      });
    } catch { return dateString; }
  };

  return {
    activeTab, setActiveTab, selectedCategory, setSelectedCategory,
    type, setType, scheduledDate, setScheduledDate, scheduledTime, setScheduledTime,
    notes, setNotes, location, setLocation, meetingLink, setMeetingLink,
    cancellingId, setCancellingId, todayStr, categories, appointments,
    availableSlots, isLoadingAppointments, isLoadingSlots, isCreating, isCancelling,
    handleCreateSubmit, handleConfirmCancel, getStatusBadge, formatDate,
  };
}
