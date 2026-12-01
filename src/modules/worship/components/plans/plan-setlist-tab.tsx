"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, Music, Pencil, Plus, Save, Sparkles, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useTranslation } from "@/context/i18n-context";
import { ReplaceWorshipSetlistItem, WorshipPlanResource, WorshipSetlistItem } from "../../types";
import { MomentDraft, SetlistMomentDialog } from "./setlist-moment-dialog";
import { SetlistSongDialog } from "./setlist-song-dialog";

interface Props {
  plan: WorshipPlanResource;
  canEdit: boolean;
  isSaving: boolean;
  onSave: (items: ReplaceWorshipSetlistItem[]) => Promise<void>;
}

export function PlanSetlistTab({ plan, canEdit, isSaving, onSave }: Props) {
  const { t } = useTranslation();
  const [items, setItems] = useState<WorshipSetlistItem[]>(() => plan.attributes.setlist ?? []);
  const [dirty, setDirty] = useState(false);
  const [songOpen, setSongOpen] = useState(false);
  const [momentIdx, setMomentIdx] = useState<number | "new" | null>(null);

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
          <div key={`${item.id}-${idx}`} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border p-3">
            <div className="flex items-center gap-3">
              <span className="text-xs font-semibold text-muted-foreground w-5">{idx + 1}.</span>
              {item.type === "song" ? <Music className="size-4 text-primary" /> : <Sparkles className="size-4 text-muted-foreground" />}
              <div>
                <p className="text-sm font-medium">{item.title}</p>
                <p className="text-xs text-muted-foreground">
                  {[item.lead_name, item.tempo ? `${item.tempo} bpm` : null, item.time_signature, item.duration_minutes ? `${item.duration_minutes} min` : null].filter(Boolean).join(" · ")}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              {item.key && <Badge variant={item.key_overridden ? "default" : "outline"}>{item.key}</Badge>}
              {canEdit && (
                <>
                  <Button variant="ghost" size="icon" disabled={idx === 0} onClick={() => move(idx, -1)}><ArrowUp className="size-4" /></Button>
                  <Button variant="ghost" size="icon" disabled={idx === items.length - 1} onClick={() => move(idx, 1)}><ArrowDown className="size-4" /></Button>
                  {item.type === "moment" && <Button variant="ghost" size="icon" onClick={() => setMomentIdx(idx)}><Pencil className="size-4" /></Button>}
                  <Button variant="ghost" size="icon" onClick={() => updateItems(items.filter((_, i) => i !== idx))}><Trash2 className="size-4 text-destructive" /></Button>
                </>
              )}
            </div>
          </div>
        ))}
      </CardContent>
      <SetlistSongDialog open={songOpen} churchId={plan.attributes.church_id} assignments={plan.attributes.assignments ?? []} onClose={() => setSongOpen(false)} onAdd={(payload, meta) => updateItems([...items, { id: Date.now(), position: items.length + 1, type: "song", title: meta.title, description: null, song_id: payload.song_id ?? null, artist: meta.artist ?? null, key: payload.key ?? null, default_key: meta.default_key ?? null, key_overridden: false, tempo: null, time_signature: null, duration_minutes: null, lead_member_id: payload.lead_member_id ?? null, lead_name: meta.lead_name ?? null }])} />
      <SetlistMomentDialog open={momentIdx !== null} initial={editingMoment} assignments={plan.attributes.assignments ?? []} onClose={() => setMomentIdx(null)} onSave={(draft) => {
        const entry: WorshipSetlistItem = { id: Date.now(), position: items.length + 1, type: "moment", title: draft.title, description: draft.description ?? null, song_id: null, artist: null, key: null, default_key: null, key_overridden: false, tempo: null, time_signature: null, duration_minutes: draft.duration_minutes ?? null, lead_member_id: draft.lead_member_id ?? null, lead_name: draft.lead_name ?? null };
        updateItems(typeof momentIdx === "number" ? items.map((it, i) => (i === momentIdx ? { ...entry, id: it.id } : it)) : [...items, entry]);
      }} />
    </Card>
  );
}
