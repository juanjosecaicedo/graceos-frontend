import type { FieldErrors } from "react-hook-form";
import { toast } from "@/lib/toast";
import type { EventFormData } from "@/modules/events/validations";

const findFirstMessage = (errors: unknown): string | undefined => {
  if (!errors || typeof errors !== "object") return undefined;
  const { message } = errors as { message?: unknown };
  if (typeof message === "string" && message) return message;
  for (const value of Object.values(errors)) {
    const nested = findFirstMessage(value);
    if (nested) return nested;
  }
  return undefined;
};

/** Surfaces validation errors that may belong to hidden fields, so submit never fails silently. */
export const notifyInvalidEventForm = (
  errors: FieldErrors<EventFormData>,
  t: (key: string) => string,
) => {
  toast.error(t("events.messages.validation_error"), {
    description: findFirstMessage(errors),
    position: "top-right",
  });
};
