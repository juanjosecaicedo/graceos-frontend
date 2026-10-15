"use client";

import { useEffect, useMemo, useRef, useState } from "react";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Plus, Loader2, Search, Users } from "lucide-react";
import {
  AttendanceResource,
  BulkCreateData,
  UpdateData,
} from "@/modules/attendances/types";
import { ServiceResource } from "@/modules/services/types";
import { EventResource } from "@/modules/events/types";
import { useInfiniteMembers } from "@/modules/members/hooks/useMembersQueries";
import UserAvatar from "@/components/user-avatar";
import MemberComboboxField from "@/components/member-field";
import { cn, DAYS_OF_WEEK } from "@/lib/utils";
import { useTranslation } from "@/context/i18n-context";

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
  isOpen,
  onOpenChange,
  onBulkSubmit,
  onUpdateSubmit,
  selected,
  onReset,
  services,
  events,
  isSubmitting,
}: AttendanceFormDialogProps) {
  const { t } = useTranslation();

  const [attendance_type, set_attendance_type] = useState<"service" | "event">(
    "service",
  );
  const [service_id, set_service_id] = useState<string>("");
  const [event_id, set_event_id] = useState<string>("");
  const [member_ids, set_member_ids] = useState<number[]>([]);
  const [single_member_id, set_single_member_id] = useState<number | undefined>(
    undefined,
  );
  const [search, set_search] = useState("");
  const [debounced_search, set_debounced_search] = useState("");
  const [is_selecting_all, set_is_selecting_all] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  const is_edit = !!selected;

  useEffect(() => {
    const timer = setTimeout(() => set_debounced_search(search), 300);
    return () => clearTimeout(timer);
  }, [search]);

  const selected_service = useMemo(
    () => services.find((s) => s.id.toString() === service_id),
    [services, service_id],
  );
  const selected_event = useMemo(
    () => events.find((e) => e.id.toString() === event_id),
    [events, event_id],
  );
  const selected_church_id =
    attendance_type === "service"
      ? selected_service?.attributes.church_id
      : selected_event?.attributes.church_id;

  const membersQuery = useInfiniteMembers(
    {
      search: debounced_search || undefined,
      perPage: 15,
      ...(selected_church_id ? { church_id: selected_church_id } : {}),
    },
    { enabled: isOpen && !is_edit },
  );

  const members = useMemo(
    () => membersQuery.data?.pages.flatMap((page) => page.data) ?? [],
    [membersQuery.data],
  );
  const member_ids_set = useMemo(() => new Set(member_ids), [member_ids]);

  useEffect(() => {
    const el = bottomRef.current;
    if (!el || is_edit || !isOpen) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (
          entry.isIntersecting &&
          membersQuery.hasNextPage &&
          !membersQuery.isFetchingNextPage
        ) {
          membersQuery.fetchNextPage();
        }
      },
      { threshold: 0.1 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [
    is_edit,
    isOpen,
    membersQuery.hasNextPage,
    membersQuery.isFetchingNextPage,
    membersQuery.fetchNextPage,
    membersQuery,
  ]);

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      set_attendance_type("service");
      set_service_id("");
      set_event_id("");
      set_member_ids([]);
      set_single_member_id(undefined);
      set_search("");
      set_debounced_search("");
    } else if (selected) {
      set_attendance_type(selected.attributes.service_id ? "service" : "event");
      set_service_id(selected.attributes.service_id?.toString() ?? "");
      set_event_id(selected.attributes.event_id?.toString() ?? "");
      set_single_member_id(selected.attributes.member_id ?? undefined);
    }
    onOpenChange(open);
  };

  const toggleMember = (id: number) => {
    set_member_ids((prev) =>
      prev.includes(id) ? prev.filter((m) => m !== id) : [...prev, id],
    );
  };

  const handleSelectAllFiltered = async () => {
    set_is_selecting_all(true);
    try {
      let result: typeof membersQuery = membersQuery;
      while (result.hasNextPage) {
        result = await membersQuery.fetchNextPage();
      }
      const allIds = (result.data?.pages ?? [])
        .flatMap((page) => page.data)
        .map((m) => Number(m.id));
      set_member_ids(allIds);
    } finally {
      set_is_selecting_all(false);
    }
  };

  const handleSubmit = async () => {
    if (is_edit) {
      await onUpdateSubmit({
        id: selected!.id,
        member_id: Number(single_member_id),
        service_id: attendance_type === "service" ? Number(service_id) : null,
        event_id: attendance_type === "event" ? Number(event_id) : null,
      });
    } else {
      await onBulkSubmit({
        member_ids,
        service_id: attendance_type === "service" ? Number(service_id) : null,
        event_id: attendance_type === "event" ? Number(event_id) : null,
      });
    }
  };

  const canSubmit = is_edit
    ? !!single_member_id &&
      (attendance_type === "service" ? !!service_id : !!event_id)
    : member_ids.length > 0 &&
      (attendance_type === "service" ? !!service_id : !!event_id);

  const summary_label =
    attendance_type === "service"
      ? selected_service
        ? `${selected_service.attributes.name} · ${DAYS_OF_WEEK.find((d) => d.value === selected_service.attributes.day)?.label ?? ""} ${selected_service.attributes.start_time?.slice(0, 5) ?? ""}`
        : null
      : selected_event
        ? `${selected_event.attributes.title} · ${new Date(selected_event.attributes.start_date).toLocaleDateString("es-CO", { day: "2-digit", month: "short", year: "numeric" })}`
        : null;

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button onClick={onReset}>
          <Plus className="mr-2 h-4 w-4" />
          {t("attendances.form.trigger_button")}
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[560px] max-h-[90vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>
            {is_edit
              ? t("attendances.form.title_edit")
              : t("attendances.form.title_create")}
          </DialogTitle>
          <DialogDescription>
            {summary_label ??
              (is_edit
                ? t("attendances.form.description_edit")
                : t("attendances.form.description_create"))}
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto space-y-4 p-2">
          {/* Tipo + Servicio/Evento */}
          <div className="grid grid-cols-2 gap-3">
            <Select
              value={attendance_type}
              onValueChange={(val) => {
                set_attendance_type(val as "service" | "event");
                set_service_id("");
                set_event_id("");
                set_member_ids([]);
              }}
            >
              <SelectTrigger>
                <SelectValue
                  placeholder={t("attendances.form.type_placeholder")}
                />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="service">
                  {t("attendances.form.type_service")}
                </SelectItem>
                <SelectItem value="event">
                  {t("attendances.form.type_event")}
                </SelectItem>
              </SelectContent>
            </Select>

            {attendance_type === "service" ? (
              <Select
                value={service_id}
                onValueChange={(val) => {
                  set_service_id(val);
                  set_member_ids([]);
                }}
              >
                <SelectTrigger>
                  <SelectValue
                    placeholder={t("attendances.form.service_placeholder")}
                  />
                </SelectTrigger>
                <SelectContent>
                  {services.map((s) => (
                    <SelectItem key={s.id} value={s.id.toString()}>
                      {s.attributes.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            ) : (
              <Select
                value={event_id}
                onValueChange={(val) => {
                  set_event_id(val);
                  set_member_ids([]);
                }}
              >
                <SelectTrigger>
                  <SelectValue
                    placeholder={t("attendances.form.event_placeholder")}
                  />
                </SelectTrigger>
                <SelectContent>
                  {events.map((e) => (
                    <SelectItem key={e.id} value={e.id.toString()}>
                      {e.attributes.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>

          {/* Miembros */}
          {is_edit ? (
            <div className="space-y-1.5">
              <Label>{t("attendances.form.member_label")}</Label>
              <MemberComboboxField
                type="openField"
                value={single_member_id}
                onChange={(id) => set_single_member_id(id)}
                placeholder={t("attendances.form.member_placeholder")}
                filterChurchId={selected_church_id}
              />
            </div>
          ) : (
            <div className="space-y-2">
              {/* Búsqueda */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder={t("attendances.form.search_placeholder")}
                  className="pl-9"
                  value={search}
                  onChange={(e) => set_search(e.target.value)}
                />
              </div>

              {/* Contador + Seleccionar todos */}
              <div className="flex items-center justify-between text-sm mt-4 mb-2">
                <span className="text-muted-foreground">
                  {member_ids.length > 0
                    ? t("attendances.form.selected_count", {
                        count: member_ids.length,
                      })
                    : ""}
                </span>
                <Button
                  type="button"
                  variant="link"
                  size="sm"
                  className="h-auto p-0 text-xs"
                  onClick={handleSelectAllFiltered}
                  disabled={is_selecting_all || membersQuery.isLoading}
                >
                  {is_selecting_all
                    ? t("attendances.form.selecting_all")
                    : t("attendances.form.select_all")}
                </Button>
              </div>

              {/* Lista */}
              <div className="h-96 overflow-y-auto rounded-md border">
                {membersQuery.isLoading ? (
                  <div className="flex items-center justify-center h-full">
                    <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                  </div>
                ) : members.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-full gap-2 text-muted-foreground text-sm">
                    <Users className="h-6 w-6" />
                    {t("attendances.form.empty_members")}
                  </div>
                ) : (
                  <div className="divide-y">
                    {members.map((m) => {
                      const id = Number(m.id);
                      const checked = member_ids_set.has(id);
                      return (
                        <div
                          key={m.id}
                          role="button"
                          tabIndex={0}
                          onClick={() => toggleMember(id)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" || e.key === " ") {
                              e.preventDefault();
                              toggleMember(id);
                            }
                          }}
                          className={cn(
                            "flex items-center gap-3 px-3 py-2 cursor-pointer transition-colors",
                            checked ? "bg-primary/10" : "hover:bg-muted/50",
                          )}
                        >
                          <Checkbox
                            checked={checked}
                            onCheckedChange={() => toggleMember(id)}
                            onClick={(e) => e.stopPropagation()}
                          />
                          <UserAvatar
                            name={m.attributes.full_name}
                            color={m.attributes.color}
                            className="h-8 w-8 shrink-0"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-medium truncate">
                              {m.attributes.full_name}
                            </p>
                            <p className="text-xs text-muted-foreground truncate">
                              {m.attributes.email}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                    <div ref={bottomRef} className="py-2">
                      {membersQuery.isFetchingNextPage && (
                        <div className="flex justify-center">
                          <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        <DialogFooter className="pt-2">
          <Button variant="outline" onClick={() => handleOpenChange(false)}>
            {t("attendances.form.cancel")}
          </Button>
          <Button onClick={handleSubmit} disabled={!canSubmit || isSubmitting}>
            {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {is_edit
              ? t("attendances.form.submit_edit")
              : member_ids.length > 0
                ? t("attendances.form.submit_create_count", {
                    count: member_ids.length,
                  })
                : t("attendances.form.submit_create")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
