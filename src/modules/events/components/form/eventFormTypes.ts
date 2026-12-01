import type { EventAttributes } from "@/modules/events/types";
import type { EventFormData } from "@/modules/events/validations";

export interface EventFormProps {
  mode: "create" | "edit";
  initial_data?: EventAttributes;
  id?: string;
  defaultStartDate?: string;
  defaultEndDate?: string;
  defaultChurchId?: number;
  defaultStatus?: EventFormData["status"];
  onSuccess?: () => void;
  onCancel?: () => void;
}
