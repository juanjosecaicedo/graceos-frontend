"use client";

import { RefObject } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Loader2, Search, Users } from "lucide-react";
import { MemberResource } from "@/modules/members/types/members";
import UserAvatar from "@/components/user-avatar";
import { cn } from "@/lib/utils";

interface Props {
  search: string;
  setSearch: (val: string) => void;
  memberIds: number[];
  memberIdsSet: Set<number>;
  toggleMember: (id: number) => void;
  members: MemberResource[];
  isSelectingAll: boolean;
  handleSelectAllFiltered: () => Promise<void>;
  isLoading: boolean;
  isFetchingNextPage: boolean;
  bottomRef: RefObject<HTMLDivElement | null>;
  t: (key: string, params?: Record<string, string | number>) => string;
}

export function AttendanceMemberList({
  search, setSearch, memberIds, memberIdsSet, toggleMember, members, isSelectingAll,
  handleSelectAllFiltered, isLoading, isFetchingNextPage, bottomRef, t,
}: Props) {
  return (
    <div className="space-y-2">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input placeholder={t("attendances.form.search_placeholder")} className="pl-9" value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>
      <div className="flex items-center justify-between text-sm mt-4 mb-2">
        <span className="text-muted-foreground">{memberIds.length > 0 ? t("attendances.form.selected_count", { count: memberIds.length }) : ""}</span>
        <Button type="button" variant="link" size="sm" className="h-auto p-0 text-xs" onClick={handleSelectAllFiltered} disabled={isSelectingAll || isLoading}>
          {isSelectingAll ? t("attendances.form.selecting_all") : t("attendances.form.select_all")}
        </Button>
      </div>
      <div className="h-96 overflow-y-auto rounded-md border">
        {isLoading ? (
          <div className="flex items-center justify-center h-full"><Loader2 className="h-5 w-5 animate-spin text-muted-foreground" /></div>
        ) : members.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full gap-2 text-muted-foreground text-sm"><Users className="h-6 w-6" />{t("attendances.form.empty_members")}</div>
        ) : (
          <div className="divide-y">
            {members.map((m) => {
              const id = Number(m.id);
              const checked = memberIdsSet.has(id);
              return (
                <div
                  key={m.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => toggleMember(id)}
                  onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggleMember(id); } }}
                  className={cn("flex items-center gap-3 px-3 py-2 cursor-pointer transition-colors", checked ? "bg-primary/10" : "hover:bg-muted/50")}
                >
                  <Checkbox checked={checked} onCheckedChange={() => toggleMember(id)} onClick={(e) => e.stopPropagation()} />
                  <UserAvatar name={m.attributes.full_name} color={m.attributes.color} avatar={m.attributes.avatar_url ?? undefined} className="h-8 w-8 shrink-0" />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium truncate">{m.attributes.full_name}</p>
                    <p className="text-xs text-muted-foreground truncate">{m.attributes.email}</p>
                  </div>
                </div>
              );
            })}
            <div ref={bottomRef} className="py-2">
              {isFetchingNextPage && <div className="flex justify-center"><Loader2 className="h-4 w-4 animate-spin text-muted-foreground" /></div>}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
