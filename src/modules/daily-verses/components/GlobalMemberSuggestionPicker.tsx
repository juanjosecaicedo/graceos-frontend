"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Building2, Check, Loader2, Search, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useChurches } from "@/modules/churches/hooks/useChurchesQueries";
import { useTranslation } from "@/context/i18n-context";
import { cn } from "cn";
import { useSuggestedMembersInfinite } from "../hooks/useDailyVerseAssignments";
import type { DailyVerseMemberSuggestionResource } from "../types";

interface Props {
  selectedMemberId: number | null;
  onSelect: (member: DailyVerseMemberSuggestionResource) => void;
  error?: string;
}

export function GlobalMemberSuggestionPicker({
  selectedMemberId,
  onSelect,
  error,
}: Props) {
  const { t } = useTranslation();
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [churchId, setChurchId] = useState<string>("all");
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 300);
    return () => clearTimeout(timer);
  }, [search]);

  const { data: churchesData } = useChurches({ perPage: 200 });
  const churches = churchesData?.data ?? [];

  const query = useSuggestedMembersInfinite({
    search: debouncedSearch || undefined,
    church_id: churchId !== "all" ? Number(churchId) : undefined,
    per_page: 20,
  });

  const members = useMemo(
    () => query.data?.pages.flatMap((page) => page.data) ?? [],
    [query.data],
  );

  useEffect(() => {
    const el = bottomRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && query.hasNextPage && !query.isFetchingNextPage) {
          query.fetchNextPage();
        }
      },
      { threshold: 0.1 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [query]);

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        <Sparkles className="size-3.5 text-primary" />
        <span>{t("daily_verse.member_picker.suggestion_hint")}</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="relative sm:col-span-2">
          <Search className="size-4 text-muted-foreground absolute left-3 top-2.5" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t("daily_verse.member_picker.search_placeholder")}
            className="pl-9"
          />
        </div>

        <Select value={churchId} onValueChange={setChurchId}>
          <SelectTrigger>
            <SelectValue placeholder={t("daily_verse.member_picker.all_churches")} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">
              {t("daily_verse.member_picker.all_churches")}
            </SelectItem>
            {churches.map((church) => (
              <SelectItem key={church.id} value={String(church.id)}>
                {church.attributes.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="max-h-72 overflow-y-auto rounded-lg border divide-y">
        {query.isLoading && (
          <div className="flex items-center justify-center p-6 text-sm text-muted-foreground gap-2">
            <Loader2 className="size-4 animate-spin" />
            {t("common.loading")}
          </div>
        )}

        {!query.isLoading && members.length === 0 && (
          <div className="p-6 text-center text-sm text-muted-foreground">
            {t("daily_verse.member_picker.empty")}
          </div>
        )}

        {members.map((member) => {
          const attrs = member.attributes;
          const isSelected = Number(member.id) === selectedMemberId;

          return (
            <button
              key={member.id}
              type="button"
              onClick={() => onSelect(member)}
              className={cn(
                "w-full text-left p-3 flex items-center justify-between gap-3 hover:bg-accent/50 transition-colors cursor-pointer",
                isSelected && "bg-primary/10",
              )}
            >
              <div className="min-w-0 space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-medium text-sm">{attrs.full_name}</span>
                  {attrs.church_name && (
                    <Badge variant="outline" className="text-xs gap-1">
                      <Building2 className="size-3" />
                      {attrs.church_name}
                    </Badge>
                  )}
                </div>
                <p className="text-xs text-muted-foreground truncate">
                  {[attrs.email, attrs.phone].filter(Boolean).join(" · ") ||
                    t("daily_verse.member_picker.no_contact")}
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <Badge variant="secondary" className="text-[11px]">
                  {attrs.last_assigned_date
                    ? t("daily_verse.member_picker.last_date", {
                        date: attrs.last_assigned_date,
                      })
                    : t("daily_verse.member_picker.never_assigned")}
                </Badge>
                {isSelected && <Check className="size-4 text-primary" />}
              </div>
            </button>
          );
        })}

        <div ref={bottomRef} className="h-2" />
        {query.isFetchingNextPage && (
          <div className="flex items-center justify-center p-2 text-xs text-muted-foreground">
            <Loader2 className="size-3.5 animate-spin mr-1.5" />
            {t("common.loading")}
          </div>
        )}
      </div>

      {error && <p className="text-sm text-destructive">{error}</p>}
    </div>
  );
}

