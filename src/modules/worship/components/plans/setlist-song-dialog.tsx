"use client";

import { useState } from "react";
import { Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useTranslation } from "@/context/i18n-context";
import { useWorshipSongs } from "../../hooks/useWorshipSongs";
import { ReplaceWorshipSetlistItem, WorshipPlanAssignment } from "../../types";

interface Props {
  open: boolean;
  churchId: number;
  assignments: WorshipPlanAssignment[];
  onClose: () => void;
  onAdd: (item: ReplaceWorshipSetlistItem, label: { title: string; artist?: string | null; default_key?: string | null; lead_name?: string | null }) => void;
}

export function SetlistSongDialog({ open, churchId, assignments, onClose, onAdd }: Props) {
  const { t } = useTranslation();
  const [search, setSearch] = useState("");
  const [leadId, setLeadId] = useState("none");
  const { data } = useWorshipSongs({ church_id: churchId, scope: "own", search: search || undefined, per_page: 25 });
  const activeMembers = assignments.filter((a) => a.status !== "declined");

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>{t("worship.plans.setlist.add_song")}</DialogTitle>
        </DialogHeader>
        <div className="space-y-3">
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 size-4 text-muted-foreground" />
            <Input
              className="pl-8"
              placeholder={t("worship.songs.filters.search")}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          {activeMembers.length > 0 && (
            <Select value={leadId} onValueChange={setLeadId}>
              <SelectTrigger>
                <SelectValue placeholder={t("worship.plans.setlist.lead_optional")} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">{t("worship.plans.setlist.no_lead")}</SelectItem>
                {activeMembers.map((a) => (
                  <SelectItem key={a.member_id} value={String(a.member_id)}>
                    {a.full_name} ({a.position_name})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
          <div className="max-h-72 divide-y overflow-y-auto rounded-lg border">
            {(data?.data ?? []).map((song) => {
              const chosenLead = leadId !== "none" ? activeMembers.find((a) => String(a.member_id) === leadId) : undefined;
              return (
                <button
                  key={song.id}
                  type="button"
                  onClick={() => {
                    onAdd(
                      {
                        type: "song",
                        song_id: Number(song.id),
                        key: song.attributes.default_key,
                        lead_member_id: chosenLead?.member_id ?? null,
                      },
                      {
                        title: song.attributes.title,
                        artist: song.attributes.artist,
                        default_key: song.attributes.default_key,
                        lead_name: chosenLead?.full_name ?? null,
                      },
                    );
                    onClose();
                  }}
                  className="flex w-full items-center justify-between p-3 text-left hover:bg-muted/60"
                >
                  <div>
                    <p className="text-sm font-medium">{song.attributes.title}</p>
                    <p className="text-xs text-muted-foreground">{song.attributes.artist ?? ""}</p>
                  </div>
                  <Badge variant="outline">{song.attributes.default_key}</Badge>
                </button>
              );
            })}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
