"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Plus, Loader2 } from "lucide-react";
import { AttendanceResource, BulkCreateData, UpdateData } from "@/modules/attendances/types";
import { ServiceResource } from "@/modules/services/types";
import { EventResource } from "@/modules/events/types";
import MemberComboboxField from "@/components/member-field";
import { useTranslation } from "@/context/i18n-context";
import { useAttendanceFormState } from "../hooks/useAttendanceFormState";
import { AttendanceTypeSelector } from "./attendance-type-selector";
import { AttendanceMemberList } from "./attendance-member-list";

interface AttendanceFormDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onBulkSubmit: (data: BulkCreateData) => Promise<void>;
  onUpdateSubmit: (data: UpdateData) => Promise<void>;
  selected: AttendanceResource | null;
  onReset: () => void;
  services: ServiceResource[];
  events: EventResource[];
  isSubmitting: boolean;
}

export function AttendanceFormDialog({
  isOpen, onOpenChange, onBulkSubmit, onUpdateSubmit, selected, onReset, services, events, isSubmitting,
}: AttendanceFormDialogProps) {
  const { t } = useTranslation();
  const s = useAttendanceFormState({ isOpen, onOpenChange, onBulkSubmit, onUpdateSubmit, selected, services, events });

  return (
    <Dialog open={isOpen} onOpenChange={s.handleOpenChange}>
      <DialogTrigger asChild>
        <Button onClick={onReset}><Plus className="mr-2 h-4 w-4" />{t("attendances.form.trigger_button")}</Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[560px] max-h-[90vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>{s.isEdit ? t("attendances.form.title_edit") : t("attendances.form.title_create")}</DialogTitle>
          <DialogDescription>{s.isEdit ? t("attendances.form.description_edit") : t("attendances.form.description_create")}</DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto space-y-4 p-2">
          <AttendanceTypeSelector
            type={s.type} setType={s.setType} serviceId={s.serviceId} setServiceId={s.setServiceId}
            eventId={s.eventId} setEventId={s.setEventId} services={services} events={events}
            onClearMembers={() => s.setMemberIds([])} t={t}
          />
          {s.isEdit ? (
            <div className="space-y-1.5">
              <Label>{t("attendances.form.member_label")}</Label>
              <MemberComboboxField type="openField" value={s.singleMemberId} onChange={s.setSingleMemberId} placeholder={t("attendances.form.member_placeholder")} filterChurchId={s.selectedChurchId} />
            </div>
          ) : (
            <AttendanceMemberList
              search={s.search} setSearch={s.setSearch} memberIds={s.memberIds} memberIdsSet={s.memberIdsSet}
              toggleMember={s.toggleMember} members={s.members} isSelectingAll={s.isSelectingAll}
              handleSelectAllFiltered={s.handleSelectAllFiltered} isLoading={s.membersQuery.isLoading}
              isFetchingNextPage={s.membersQuery.isFetchingNextPage} bottomRef={s.bottomRef} t={t}
            />
          )}
        </div>

        <DialogFooter className="pt-2">
          <Button variant="outline" onClick={() => s.handleOpenChange(false)}>{t("attendances.form.cancel")}</Button>
          <Button onClick={s.handleSubmit} disabled={!s.canSubmit || isSubmitting}>
            {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {s.isEdit ? t("attendances.form.submit_edit") : s.memberIds.length > 0 ? t("attendances.form.submit_create_count", { count: s.memberIds.length }) : t("attendances.form.submit_create")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
