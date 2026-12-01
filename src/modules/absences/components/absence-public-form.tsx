"use client";

import { AbsenceForm } from "./absence-form";
import type { MemberLookupData } from "@/modules/members/api-client/members";
import type { AbsenceFormData } from "../validations";

export interface AbsencePublicFormProps {
  member: MemberLookupData;
  onSubmit: (data: AbsenceFormData) => Promise<void> | void;
  isSubmitting?: boolean;
  onCancel?: () => void;
}

/**
 * Reuses the unified AbsenceForm component configured for public member/pastor access.
 */
export default function AbsencePublicForm({
  member,
  onSubmit,
  isSubmitting = false,
  onCancel,
}: AbsencePublicFormProps) {
  return (
    <AbsenceForm
      mode="create"
      isPublic={true}
      member={member}
      defaultChurchId={Number(member.church_id) || 1}
      defaultAbsentableType={member.is_pastor ? "pastor" : "employee"}
      defaultAbsentableId={Number(
        member.pastor_id || member.employee_id || member.id
      )}
      onSubmitOverride={onSubmit}
      isSubmittingOverride={isSubmitting}
      onCancel={onCancel}
    />
  );
}

export { AbsenceForm };
