"use client";

import { useState } from "react";
import { Music, Plus, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useTranslation } from "@/context/i18n-context";
import { ReplaceWorshipSetlistItem, WorshipPlanResource, WorshipSetlistItem } from "../../types";
import { PlanSetlistRow } from "./plan-setlist-row";
import { MomentDraft, SetlistMomentDialog } from "./setlist-moment-dialog";
import { SetlistSongDialog } from "./setlist-song-dialog";
import { SetlistSongEditDialog } from "./setlist-song-edit-dialog";

interface Props {
  plan: WorshipPlanResource;
  canEdit: boolean;
  isSaving: boolean;
  onSave: (items: ReplaceWorshipSetlistItem[]) => Promise<void>;
}

export function PlanSetlistTab({ plan, canEdit, isSaving, onSave }: Props) {
  const { t } = useTranslation();
  const serverList = plan.attributes.setlist ?? [];
  const serverSig = JSON.stringify(serverList);
  const [prevSig, setPrevSig] = useState(serverSig);
  const [items, setItems] = useState<WorshipSetlistItem[]>(() => serverList);
  const [dirty, setDirty] = useState(false);
  const [songOpen, setSongOpen] = useState(false);
  const [songEditIdx, setSongEditIdx] = useState<number | null>(null);
  const [momentIdx, setMomentIdx] = useState<number | "new" | null>(null);

  if (serverSig !== prevSig) {
    setPrevSig(serverSig);
    if (!dirty) setItems(serverList);
  }

  const updateItems = (next: WorshipSetlistItem[]) => { setItems(next); setDirty(true); };
  const move = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= items.length) return;
    const copy = [...items];
    [copy[idx], copy[target]] = [copy[target], copy[idx]];
    updateItems(copy);
  };

  const handleSave = async () => {
    await onSave(items.map((i) => ({
      type: i.type, song_id: i.song_id, title: i.type === "moment" ? i.title : undefined,
      description: i.description, key: i.key, duration_minutes: i.duration_minutes, lead_member_id: i.lead_member_id,
    })));
    setDirty(false);
  };

  const totalMin = items.reduce((sum, i) => sum + (i.duration_minutes ?? 0), 0);
  const editingMoment: MomentDraft | null = typeof momentIdx === "number" ? items[momentIdx] : null;
  const editingSong: WorshipSetlistItem | null = songEditIdx !== null ? (items[songEditIdx] ?? null) : null;
  const assignments = plan.attributes.assignments ?? [];

  return (
    <Card>
      <CardHeader className="flex flex-wrap flex-row items-center justify-between gap-2">
        <div>
          <CardTitle className="text-base">{t("worship.plans.tabs.setlist")}</CardTitle>
          <p className="text-xs text-muted-foreground">{t("worship.plans.setlist.total_minutes", { minutes: totalMin })}</p>
        </div>
        {canEdit && (
          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant="outline" onClick={() => setSongOpen(true)}><Music className="mr-1.5 size-4" />{t("worship.plans.setlist.add_song")}</Button>
            <Button size="sm" variant="outline" onClick={() => setMomentIdx("new")}><Plus className="mr-1.5 size-4" />{t("worship.plans.setlist.add_moment")}</Button>
            {dirty && <Button size="sm" onClick={handleSave} disabled={isSaving}><Save className="mr-1.5 size-4" />{t("worship.common.save")}</Button>}
          </div>
        )}
      </CardHeader>
      <CardContent className="space-y-2">
        {items.length === 0 ? (
          <p className="py-6 text-center text-sm text-muted-foreground">{t("worship.plans.setlist.empty")}</p>
        ) : items.map((item, idx) => (
          <PlanSetlistRow
            key={`${item.id}-${idx}`} item={item} index={idx} total={items.length} canEdit={canEdit}
            onMove={(dir) => move(idx, dir)}
            onEdit={() => (item.type === "song" ? setSongEditIdx(idx) : setMomentIdx(idx))}
            onDelete={() => updateItems(items.filter((_, i) => i !== idx))}
          />
        ))}
      </CardContent>
      <SetlistSongDialog open={songOpen} churchId={plan.attributes.church_id} assignments={assignments} onClose={() => setSongOpen(false)} onAdd={(payload, meta) => updateItems([...items, { id: Date.now(), position: items.length + 1, type: "song", title: meta.title, description: null, song_id: payload.song_id ?? null, artist: meta.artist ?? null, key: payload.key ?? null, default_key: meta.default_key ?? null, key_overridden: false, tempo: meta.tempo ?? null, time_signature: meta.time_signature ?? null, duration_minutes: null, lead_member_id: payload.lead_member_id ?? null, lead_name: meta.lead_name ?? null }])} />
      <SetlistSongEditDialog open={songEditIdx !== null} item={editingSong} assignments={assignments} onClose={() => setSongEditIdx(null)} onSave={(patch) => {
        if (songEditIdx === null) return;
        updateItems(items.map((it, i) => (i === songEditIdx ? { ...it, ...patch } : it)));
      }} />
      <SetlistMomentDialog open={momentIdx !== null} initial={editingMoment} assignments={assignments} onClose={() => setMomentIdx(null)} onSave={(draft) => {
        const entry: WorshipSetlistItem = { id: Date.now(), position: items.length + 1, type: "moment", title: draft.title, description: draft.description ?? null, song_id: null, artist: null, key: null, default_key: null, key_overridden: false, tempo: null, time_signature: null, duration_minutes: draft.duration_minutes ?? null, lead_member_id: draft.lead_member_id ?? null, lead_name: draft.lead_name ?? null };
        updateItems(typeof momentIdx === "number" ? items.map((it, i) => (i === momentIdx ? { ...entry, id: it.id } : it)) : [...items, entry]);
      }} />
    </Card>
  );
}
