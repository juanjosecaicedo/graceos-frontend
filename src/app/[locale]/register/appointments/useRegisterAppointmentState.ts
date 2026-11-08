"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { MemberLookupData } from "@/modules/members/api-client/members";
import { getPublicMemberSession, clearPublicMemberSession } from "@/modules/members/utils/publicMemberSession";
import { usePublicAppointmentMutations } from "@/modules/appointments/hooks/usePublicAppointments";
import { appointmentPublicFormSchema } from "@/modules/appointments/components/appointment-public-schema";

export function useRegisterAppointmentState() {
  const [member, setMember] = useState<MemberLookupData | null>(null);
  const [isInitializing, setIsInitializing] = useState(true);
  const [viewMode, setViewMode] = useState<"portal" | "form">("portal");
  const currentYear = new Date().getFullYear();

  const { createAppointment, isCreating } = usePublicAppointmentMutations();

  useEffect(() => {
    const session = getPublicMemberSession();
    queueMicrotask(() => {
      if (session) setMember(session);
      setIsInitializing(false);
    });
  }, []);

  const form = useForm<z.infer<typeof appointmentPublicFormSchema>>({
    resolver: zodResolver(appointmentPublicFormSchema),
    defaultValues: {
      type: "in_person", member_id: member?.id || "", appointment_category_id: "",
      scheduled_at: "", notes: "", location: "", meeting_link: "",
    },
  });

  useEffect(() => {
    if (member?.id) form.setValue("member_id", member.id);
  }, [member, form]);

  const handleLogout = () => {
    clearPublicMemberSession();
    setMember(null);
  };

  const handleFormSubmit = async (data: z.infer<typeof appointmentPublicFormSchema>) => {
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
      type: "in_person", member_id: member.id, appointment_category_id: "",
      scheduled_at: "", notes: "", location: "", meeting_link: "",
    });
    setViewMode("portal");
  };

  return {
    member, setMember, isInitializing, viewMode, setViewMode, currentYear,
    form, isCreating, handleLogout, handleFormSubmit,
  };
}
