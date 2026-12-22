"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useInfiniteMembers } from "@/modules/members/hooks/useMembersQueries";
import { CourseEnrollmentResource } from "@/modules/schools-training/types";
import { Checkbox } from "@/components/ui/checkbox";
import UserAvatar from "@/components/user-avatar";
import { Loader2, X } from "lucide-react";
import { useTranslation } from "@/context/i18n-context";

interface CourseBatchMemberPickerProps {
  selectedIds: number[];
  onChange: (ids: number[]) => void;
  existingEnrollments: CourseEnrollmentResource[];
  churchId?: number;
}

export function CourseBatchMemberPicker({ selectedIds, onChange, existingEnrollments, churchId }: CourseBatchMemberPickerProps) {
  const { t } = useTranslation();
  const [search, setSearch] = useState("");
  const [debounced, setDebounced] = useState("");
  const [nameCache, setNameCache] = useState<Record<number, string>>({});
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(search), 300);
    return () => clearTimeout(timer);
  }, [search]);

  const query = useInfiniteMembers({
    search: debounced || undefined, perPage: 15, is_visitor: false, status: "active",
    ...(churchId ? { church_id: churchId } : {}),
  });
  const members = useMemo(() => query.data?.pages.flatMap((p) => p.data) ?? [], [query.data]);

  useEffect(() => {
    const el = bottomRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && query.hasNextPage && !query.isFetchingNextPage) query.fetchNextPage();
    }, { threshold: 0.1 });
    obs.observe(el);
    return () => obs.disconnect();
  }, [query]);

  const enrolledMap = useMemo(() => {
    const map = new Map<number, string>();
    for (const e of existingEnrollments) map.set(Number(e.attributes.member_id), e.attributes.status);
    return map;
  }, [existingEnrollments]);

  const toggleMember = (id: number, fullName: string) => {
    setNameCache((prev) => ({ ...prev, [id]: fullName }));
    onChange(selectedIds.includes(id) ? selectedIds.filter((v) => v !== id) : [...selectedIds, id]);
  };

  return (
    <div className="rounded-xl border-2 border-emerald-700/60 bg-card overflow-hidden">
      <div className="flex flex-wrap items-center gap-1.5 p-2.5 border-b border-border/60">
        {selectedIds.map((id) => {
          const label = nameCache[id] || members.find((m) => Number(m.id) === id)?.attributes.full_name || `#${id}`;
          return (
            <span key={id} className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 text-xs font-semibold">
              {label}
              <button type="button" onClick={() => onChange(selectedIds.filter((v) => v !== id))} className="hover:opacity-75 cursor-pointer"><X className="size-3" /></button>
            </span>
          );
        })}
        <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder={t("schools.enrollments.search_members_inline")} className="flex-1 min-w-[140px] bg-transparent text-xs outline-none placeholder:text-muted-foreground py-1" />
      </div>

      <div className="max-h-52 overflow-y-auto p-1.5 space-y-1">
        {query.isLoading ? (
          <div className="flex justify-center py-6"><Loader2 className="size-4 animate-spin text-muted-foreground" /></div>
        ) : (
          members.map((m) => {
            const id = Number(m.id);
            const enrolledStatus = enrolledMap.get(id);
            const isEnrolled = Boolean(enrolledStatus);
            const isChecked = selectedIds.includes(id);
            return (
              <div key={m.id} onClick={() => !isEnrolled && toggleMember(id, m.attributes.full_name)} className={`flex items-center gap-3 p-2 rounded-lg transition-colors ${isEnrolled ? "opacity-55 cursor-not-allowed" : isChecked ? "bg-emerald-500/10 cursor-pointer" : "hover:bg-muted/50 cursor-pointer"}`}>
                <Checkbox checked={isChecked || isEnrolled} disabled={isEnrolled} className="data-[state=checked]:bg-emerald-700 data-[state=checked]:border-emerald-700" />
                <UserAvatar name={m.attributes.full_name} color={m.attributes.color || undefined} avatar={m.attributes.avatar_url ?? undefined} className="size-8 shrink-0" initialsClassName="text-xs" />
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold text-foreground truncate">{m.attributes.full_name}</p>
                  <p className="text-[11px] text-muted-foreground truncate">
                    {isEnrolled ? `${t("schools.enrollments.already_enrolled")} · ${t(`schools.enrollments.status_${enrolledStatus}`)}` : m.attributes.email || m.attributes.document_number || "—"}
                  </p>
                </div>
              </div>
            );
          })
        )}
        <div ref={bottomRef} className="py-0.5" />
      </div>
    </div>
  );
}
