"use client";

import { AppointmentResource } from "@/modules/appointments/types";
import { AssignModal } from "./assign-modal";
import { RejectModal } from "./reject-modal";
import { AbsentModal } from "./absent-modal";
import { MeetingLinkModal } from "./meeting-link-modal";

interface Props {
  selectedAppointment: AppointmentResource | null;
  assignOpen: boolean;
  setAssignOpen: (v: boolean) => void;
  rejectOpen: boolean;
  setRejectOpen: (v: boolean) => void;
  absentOpen: boolean;
  setAbsentOpen: (v: boolean) => void;
  meetingLinkOpen: boolean;
  setMeetingLinkOpen: (v: boolean) => void;
  onAssign: (id: string | number, assigneeId: number) => Promise<void>;
  onReject: (id: string | number, reason: string) => Promise<void>;
  onAbsent: (id: string | number, reason: string) => Promise<void>;
  onMeetingLink: (id: string | number, link: string) => Promise<void>;
  isAssignPending: boolean;
  isRejectPending: boolean;
  isAbsentPending: boolean;
  isMeetingLinkPending: boolean;
}

export function AppointmentsModals({
  selectedAppointment, assignOpen, setAssignOpen, rejectOpen, setRejectOpen,
  absentOpen, setAbsentOpen, meetingLinkOpen, setMeetingLinkOpen,
  onAssign, onReject, onAbsent, onMeetingLink,
  isAssignPending, isRejectPending, isAbsentPending, isMeetingLinkPending,
}: Props) {
  if (!selectedAppointment) return null;

  return (
    <>
      <AssignModal
        open={assignOpen}
        onOpenChange={setAssignOpen}
        isPending={isAssignPending}
        church_id={selectedAppointment.attributes.church_id}
        onConfirm={(assignee_id) => onAssign(selectedAppointment.id, assignee_id)}
      />
      <RejectModal
        open={rejectOpen}
        onOpenChange={setRejectOpen}
        isPending={isRejectPending}
        onConfirm={(reason) => onReject(selectedAppointment.id, reason)}
      />
      <AbsentModal
        open={absentOpen}
        onOpenChange={setAbsentOpen}
        isPending={isAbsentPending}
        onConfirm={(reason) => onAbsent(selectedAppointment.id, reason)}
      />
      <MeetingLinkModal
        open={meetingLinkOpen}
        onOpenChange={setMeetingLinkOpen}
        initialValue={selectedAppointment.attributes.meeting_link}
        isPending={isMeetingLinkPending}
        onConfirm={(link) => onMeetingLink(selectedAppointment.id, link)}
      />
    </>
  );
}

