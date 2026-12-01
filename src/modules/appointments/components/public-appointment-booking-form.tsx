"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar, Clock, MapPin, Video, CalendarCheck, Loader2 } from "lucide-react";
import { AppointmentCategoryResource, AppointmentType } from "../types";
import { PublicAppointmentModalitySelector } from "./public-appointment-modality-selector";

interface Props {
  categories: AppointmentCategoryResource[];
  selectedCategory: string; setSelectedCategory: (v: string) => void;
  type: AppointmentType; setType: (v: AppointmentType) => void;
  scheduledDate: string; setScheduledDate: (v: string) => void;
  scheduledTime: string; setScheduledTime: (v: string) => void;
  location: string; setLocation: (v: string) => void;
  meetingLink: string; setMeetingLink: (v: string) => void;
  notes: string; setNotes: (v: string) => void;
  availableSlots: string[];
  isLoadingSlots: boolean;
  isCreating: boolean;
  todayStr: string;
  onSubmit: (e: React.FormEvent) => Promise<void>;
  t: (key: string) => string;
}

export function PublicAppointmentBookingForm({
  categories, selectedCategory, setSelectedCategory, type, setType,
  scheduledDate, setScheduledDate, scheduledTime, setScheduledTime,
  location, setLocation, meetingLink, setMeetingLink, notes, setNotes,
  availableSlots, isLoadingSlots, isCreating, todayStr, onSubmit, t,
}: Props) {
  return (
    <form onSubmit={onSubmit} className="space-y-6 max-w-2xl mx-auto">
      <div className="space-y-2">
        <Label htmlFor="category" className="text-sm font-semibold">{t("appointments.form.category_label")} *</Label>
        <Select value={selectedCategory} onValueChange={setSelectedCategory} required>
          <SelectTrigger id="category" className="h-11"><SelectValue placeholder={t("appointments.form.category_placeholder")} /></SelectTrigger>
          <SelectContent>
            {categories.map((cat) => (
              <SelectItem key={cat.id} value={String(cat.id)}>
                <div className="flex items-center gap-2">
                  <span className="h-3 w-3 rounded-full shrink-0" style={{ backgroundColor: cat.attributes.color || "#3b82f6" }} />
                  <span className="font-medium">{cat.attributes.name}</span>
                </div>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <PublicAppointmentModalitySelector type={type} setType={setType} t={t} />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="date" className="text-sm font-semibold">{t("appointments.form.scheduled_at_label")}</Label>
          <div className="relative">
            <Calendar className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input id="date" type="date" min={todayStr} value={scheduledDate} onChange={(e) => { setScheduledDate(e.target.value); setScheduledTime(""); }} className="pl-10 h-11" required />
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="time" className="text-sm font-semibold">{t("appointments.public.available_slot_label")}</Label>
          <Select value={scheduledTime} onValueChange={setScheduledTime} disabled={!scheduledDate || isLoadingSlots} required>
            <SelectTrigger id="time" className="h-11"><Clock className="h-4 w-4 mr-2 text-muted-foreground" /><SelectValue placeholder={!scheduledDate ? t("appointments.public.select_date_first") : t("appointments.public.select_slot_placeholder")} /></SelectTrigger>
            <SelectContent>
              {availableSlots.length === 0 ? <SelectItem value="none" disabled>{t("appointments.public.no_slots_available")}</SelectItem> : availableSlots.map((slot) => <SelectItem key={slot} value={slot}>{slot} hrs</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
      </div>

      {type === "in_person" ? (
        <div className="space-y-2">
          <Label htmlFor="location" className="text-sm font-semibold">{t("appointments.form.location_label")}</Label>
          <div className="relative"><MapPin className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" /><Input id="location" type="text" placeholder={t("appointments.form.location_placeholder")} value={location} onChange={(e) => setLocation(e.target.value)} className="pl-10 h-11" /></div>
        </div>
      ) : (
        <div className="space-y-2">
          <Label htmlFor="meeting_link" className="text-sm font-semibold">{t("appointments.form.meeting_link_label")}</Label>
          <div className="relative"><Video className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" /><Input id="meeting_link" type="url" placeholder={t("appointments.form.meeting_link_placeholder")} value={meetingLink} onChange={(e) => setMeetingLink(e.target.value)} className="pl-10 h-11" /></div>
        </div>
      )}

      <div className="space-y-2">
        <Label htmlFor="notes" className="text-sm font-semibold">{t("appointments.form.notes_label")}</Label>
        <Textarea id="notes" placeholder={t("appointments.form.notes_placeholder")} value={notes} onChange={(e) => setNotes(e.target.value)} rows={3} />
      </div>

      <Button type="submit" disabled={isCreating || !selectedCategory || !scheduledDate || !scheduledTime} className="w-full h-12 text-base font-semibold shadow-md">
        {isCreating ? <><Loader2 className="mr-2 h-5 w-5 animate-spin" />{t("appointments.public.booking")}</> : <><CalendarCheck className="mr-2 h-5 w-5" />{t("appointments.public.confirm_booking")}</>}
      </Button>
    </form>
  );
}
