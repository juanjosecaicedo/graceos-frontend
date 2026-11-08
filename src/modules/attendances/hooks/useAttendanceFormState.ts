import { useEffect, useMemo, useRef, useState } from "react";
import { AttendanceResource, BulkCreateData, UpdateData } from "@/modules/attendances/types";
import { ServiceResource } from "@/modules/services/types";
import { EventResource } from "@/modules/events/types";
import { useInfiniteMembers } from "@/modules/members/hooks/useMembersQueries";

interface StateProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onBulkSubmit: (data: BulkCreateData) => Promise<void>;
  onUpdateSubmit: (data: UpdateData) => Promise<void>;
  selected: AttendanceResource | null;
  services: ServiceResource[];
  events: EventResource[];
}

export const useAttendanceFormState = ({
  isOpen, onOpenChange, onBulkSubmit, onUpdateSubmit, selected, services, events,
}: StateProps) => {
  const [type, setType] = useState<"service" | "event">("service");
  const [serviceId, setServiceId] = useState("");
  const [eventId, setEventId] = useState("");
  const [memberIds, setMemberIds] = useState<number[]>([]);
  const [singleMemberId, setSingleMemberId] = useState<number | undefined>();
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [isSelectingAll, setIsSelectingAll] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const isEdit = !!selected;

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 300);
    return () => clearTimeout(timer);
  }, [search]);

  const selectedService = useMemo(() => services.find((s) => s.id.toString() === serviceId), [services, serviceId]);
  const selectedEvent = useMemo(() => events.find((e) => e.id.toString() === eventId), [events, eventId]);
  const selectedChurchId = type === "service" ? selectedService?.attributes.church_id : selectedEvent?.attributes.church_id;

  const membersQuery = useInfiniteMembers(
    { search: debouncedSearch || undefined, perPage: 15, ...(selectedChurchId ? { church_id: selectedChurchId } : {}) },
    { enabled: isOpen && !isEdit },
  );

  const members = useMemo(() => membersQuery.data?.pages.flatMap((p) => p.data) ?? [], [membersQuery.data]);
  const memberIdsSet = useMemo(() => new Set(memberIds), [memberIds]);

  useEffect(() => {
    const el = bottomRef.current;
    if (!el || isEdit || !isOpen) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && membersQuery.hasNextPage && !membersQuery.isFetchingNextPage) membersQuery.fetchNextPage();
    }, { threshold: 0.1 });
    observer.observe(el);
    return () => observer.disconnect();
  }, [isEdit, isOpen, membersQuery]);

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      setType("service"); setServiceId(""); setEventId(""); setMemberIds([]); setSingleMemberId(undefined); setSearch("");
    } else if (selected) {
      setType(selected.attributes.service_id ? "service" : "event");
      setServiceId(selected.attributes.service_id?.toString() ?? "");
      setEventId(selected.attributes.event_id?.toString() ?? "");
      setSingleMemberId(selected.attributes.member_id ?? undefined);
    }
    onOpenChange(open);
  };

  const toggleMember = (id: number) => setMemberIds((prev) => (prev.includes(id) ? prev.filter((m) => m !== id) : [...prev, id]));

  const handleSelectAllFiltered = async () => {
    setIsSelectingAll(true);
    try {
      let res = membersQuery;
      while (res.hasNextPage) res = await membersQuery.fetchNextPage();
      setMemberIds((res.data?.pages ?? []).flatMap((p) => p.data).map((m) => Number(m.id)));
    } finally { setIsSelectingAll(false); }
  };

  const handleSubmit = async () => {
    const sId = type === "service" ? Number(serviceId) : null;
    const eId = type === "event" ? Number(eventId) : null;
    if (isEdit) {
      await onUpdateSubmit({ id: selected!.id, member_id: Number(singleMemberId), service_id: sId, event_id: eId });
    } else {
      await onBulkSubmit({ member_ids: memberIds, service_id: sId, event_id: eId });
    }
  };

  const canSubmit = isEdit ? !!singleMemberId && (type === "service" ? !!serviceId : !!eventId) : memberIds.length > 0 && (type === "service" ? !!serviceId : !!eventId);

  return {
    type, setType, serviceId, setServiceId, eventId, setEventId, memberIds, setMemberIds, singleMemberId, setSingleMemberId,
    search, setSearch, isSelectingAll, isEdit, selectedChurchId, selectedService, selectedEvent, membersQuery, members,
    memberIdsSet, bottomRef, handleOpenChange, toggleMember, handleSelectAllFiltered, handleSubmit, canSubmit,
  };
};
