"use client";

import { useEffect, useRef, useState } from "react";
import { useInfiniteQuery } from "@tanstack/react-query";
import { Loader2, Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useTranslation } from "@/context/i18n-context";
import { worshipSongsApi } from "../../api-client";
import { ReplaceWorshipSetlistItem, WorshipPlanAssignment, worshipKeys } from "../../types";
import { deduplicatePlanMembers } from "../../utils/members";

export interface SetlistSongMeta {
  title: string; artist?: string | null; default_key?: string | null;
  tempo?: number | null; time_signature?: string | null; lead_name?: string | null;
}

interface Props {
  open: boolean; churchId: number; assignments: WorshipPlanAssignment[];
  onClose: () => void; onAdd: (item: ReplaceWorshipSetlistItem, label: SetlistSongMeta) => void;
}

export function SetlistSongDialog({ open, churchId, assignments, onClose, onAdd }: Props) {
  const { t } = useTranslation();
  const [search, setSearch] = useState("");
  const [debounced, setDebounced] = useState("");
  const [leadId, setLeadId] = useState("none");
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const members = deduplicatePlanMembers(assignments);

  useEffect(() => {
    const id = setTimeout(() => setDebounced(search.trim()), 300);
    return () => clearTimeout(id);
  }, [search]);

  const { data, isLoading, fetchNextPage, hasNextPage, isFetchingNextPage } = useInfiniteQuery({
    queryKey: [...worshipKeys.songs(), "picker", churchId, debounced],
    queryFn: ({ pageParam }) =>
      worshipSongsApi.getAll({ church_id: churchId, scope: "own", search: debounced || undefined, page: pageParam, per_page: 25 }),
    initialPageParam: 1,
    getNextPageParam: (last) => (last.meta.current_page < last.meta.last_page ? last.meta.current_page + 1 : undefined),
    enabled: open && churchId > 0,
  });

  useEffect(() => {
    const el = sentinelRef.current;
    if (!el || !hasNextPage || isFetchingNextPage) return;
    const obs = new IntersectionObserver((entries) => {
      if (entries[0]?.isIntersecting) fetchNextPage();
    }, { threshold: 0.1 });
    obs.observe(el);
    return () => obs.disconnect();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  const songs = data?.pages.flatMap((p) => p.data) ?? [];
  const chosenLead = leadId !== "none" ? members.find((m) => String(m.member_id) === leadId) : undefined;

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-lg">
        <DialogHeader><DialogTitle>{t("worship.plans.setlist.add_song")}</DialogTitle></DialogHeader>
        <div className="space-y-3">
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 size-4 text-muted-foreground" />
            <Input className="pl-8" placeholder={t("worship.songs.filters.search")} value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          {members.length > 0 && (
            <Select value={leadId} onValueChange={setLeadId}>
              <SelectTrigger><SelectValue placeholder={t("worship.plans.setlist.lead_optional")} /></SelectTrigger>
              <SelectContent>
                <SelectItem value="none">{t("worship.plans.setlist.no_lead")}</SelectItem>
                {members.map((m) => <SelectItem key={m.member_id} value={String(m.member_id)}>{m.label}</SelectItem>)}
              </SelectContent>
            </Select>
          )}
          <div className="max-h-72 divide-y overflow-y-auto rounded-lg border">
            {isLoading ? (
              <div className="flex justify-center py-8"><Loader2 className="size-5 animate-spin text-muted-foreground" /></div>
            ) : songs.length === 0 ? (
              <p className="py-8 text-center text-sm text-muted-foreground">{t("worship.songs.empty")}</p>
            ) : songs.map((song) => (
              <button key={song.id} type="button" onClick={() => {
                onAdd(
                  { type: "song", song_id: Number(song.id), key: song.attributes.default_key, lead_member_id: chosenLead?.member_id ?? null },
                  { title: song.attributes.title, artist: song.attributes.artist, default_key: song.attributes.default_key, tempo: song.attributes.tempo, time_signature: song.attributes.time_signature, lead_name: chosenLead?.full_name ?? null },
                );
                onClose();
              }} className="flex w-full items-center justify-between p-3 text-left hover:bg-muted/60">
                <div><p className="text-sm font-medium">{song.attributes.title}</p><p className="text-xs text-muted-foreground">{song.attributes.artist ?? ""}</p></div>
                <Badge variant="outline">{song.attributes.default_key}</Badge>
              </button>
            ))}
            <div ref={sentinelRef} className="h-1" />
            {isFetchingNextPage && <div className="flex justify-center py-2"><Loader2 className="size-4 animate-spin text-muted-foreground" /></div>}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
