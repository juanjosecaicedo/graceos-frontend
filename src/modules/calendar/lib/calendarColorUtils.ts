import { COLORS } from "@/lib/utils";
import type { AppointmentStatus } from "@/modules/appointments/types";

export const APPOINTMENT_STATUS_COLOR: Record<AppointmentStatus, string> = {
  pending: COLORS[2].value,
  confirmed: COLORS[5].value,
  completed: COLORS[3].value,
  cancelled: COLORS[8].value,
  rejected: COLORS[0].value,
  absent: COLORS[1].value,
};

export function hashCalendarColor(key: string): string {
  let hash = 0;
  for (let i = 0; i < key.length; i++) {
    hash = (hash << 5) - hash + key.charCodeAt(i);
    hash |= 0;
  }
  return COLORS[Math.abs(hash) % COLORS.length].value;
}

export function parseSqlDateTime(value: string): Date {
  return new Date(value.replace(" ", "T"));
}

