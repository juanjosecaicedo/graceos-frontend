import type { EventAttributes } from "@/modules/events/types";
import type { EventFormData } from "@/modules/events/validations";

export const toSqlDateTime = (value?: string | null) => {
  if (!value) return null;
  const withSpace = value.replace("T", " ");
  return withSpace.length === 16 ? `${withSpace}:00` : withSpace;
};

export function buildEventDefaultValues(
  initial_data?: EventAttributes,
  defaultStart = "",
  defaultEnd = "",
  defaultChurchId?: number,
  defaultStatus: EventFormData["status"] = "active",
): EventFormData {
  return {
    title: initial_data?.title ?? "",
    description: initial_data?.description ?? "",
    start_date: defaultStart,
    end_date: defaultEnd,
    location: initial_data?.location ?? "",
    latitude: initial_data?.latitude ?? "",
    longitude: initial_data?.longitude ?? "",
    status: (initial_data?.status as EventFormData["status"]) ?? defaultStatus ?? "active",
    category: (initial_data?.category as EventFormData["category"]) ?? "culto",
    expected_attendees: Number(initial_data?.expected_attendees ?? 0) || 0,
    church_id: (initial_data?.church_id ?? defaultChurchId ?? undefined) as unknown as number,
    file_id: initial_data?.file_id ?? undefined,
    notification_recipients: initial_data?.notification_recipients ?? { mode: "all" },
    target_audience: initial_data?.target_audience ?? "general",
    location_type: initial_data?.location_type ?? "in_person",
    meeting_link: initial_data?.meeting_link ?? "",
    requires_registration: initial_data?.requires_registration ?? false,
    registration_start_date: initial_data?.registration_start_date ?? "",
    registration_end_date: initial_data?.registration_end_date ?? "",
    max_capacity: initial_data?.max_capacity ?? undefined,
    allow_guest_registration: initial_data?.allow_guest_registration ?? true,
    is_public: initial_data?.is_public ?? true,
    is_paid: initial_data?.is_paid ?? false,
    // Laravel casts price as `decimal:2`, so it arrives as a string (e.g. "0.00").
    price: Number(initial_data?.price ?? 0) || 0,
    currency: initial_data?.currency ?? "COP",
  };
}

export function buildEventPayload(data: EventFormData, defaultStatus: EventFormData["status"] = "active") {
  const allowsLink = data.location_type === "online" || data.location_type === "hybrid";
  return {
    ...data,
    status: data.status ?? defaultStatus ?? "active",
    latitude: data.latitude?.trim() ? data.latitude.trim() : null,
    longitude: data.longitude?.trim() ? data.longitude.trim() : null,
    meeting_link: allowsLink && data.meeting_link?.trim() ? data.meeting_link.trim() : null,
    start_date: toSqlDateTime(data.start_date)!,
    end_date: toSqlDateTime(data.end_date)!,
    registration_start_date: data.requires_registration ? toSqlDateTime(data.registration_start_date) : null,
    registration_end_date: data.requires_registration ? toSqlDateTime(data.registration_end_date) : null,
  };
}
