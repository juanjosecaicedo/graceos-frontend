"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useTranslation } from "@/context/i18n-context";
import { WorshipTemplateMoment } from "../../types";

interface Props {
  moments: WorshipTemplateMoment[];
  onChange: (next: WorshipTemplateMoment[]) => void;
}

export function TemplateMomentsCard({ moments, onChange }: Props) {
  const { t } = useTranslation();
  const [draft, setDraft] = useState({ title: "", minutes: "" });

  const move = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= moments.length) return;
    const copy = [...moments];
    [copy[idx], copy[target]] = [copy[target], copy[idx]];
    onChange(copy);
  };

  const add = () => {
    if (!draft.title.trim()) return;
    onChange([
      ...moments,
      { title: draft.title.trim(), duration_minutes: draft.minutes ? Number(draft.minutes) : null },
    ]);
    setDraft({ title: "", minutes: "" });
  };

  return (
    <Card>
      <CardHeader><CardTitle className="text-base">{t("worship.templates.form.moments")}</CardTitle></CardHeader>
      <CardContent className="space-y-3">
        {moments.map((m, idx) => (
          <div key={idx} className="flex items-center justify-between rounded-lg border p-2.5 text-sm">
            <span>{idx + 1}. {m.title}{m.duration_minutes ? ` · ${m.duration_minutes} min` : ""}</span>
            <div className="flex gap-1">
              <Button type="button" size="icon" variant="ghost" disabled={idx === 0} onClick={() => move(idx, -1)}><ArrowUp className="size-4" /></Button>
              <Button type="button" size="icon" variant="ghost" disabled={idx === moments.length - 1} onClick={() => move(idx, 1)}><ArrowDown className="size-4" /></Button>
              <Button type="button" size="icon" variant="ghost" onClick={() => onChange(moments.filter((_, i) => i !== idx))}><Trash2 className="size-4 text-destructive" /></Button>
            </div>
          </div>
        ))}
        <div className="flex flex-wrap gap-2">
          <Input className="flex-1 min-w-[180px]" placeholder={t("worship.plans.setlist.moment_title")} value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} />
          <Input className="w-[100px]" type="number" min={1} max={600} placeholder="min" value={draft.minutes} onChange={(e) => setDraft({ ...draft, minutes: e.target.value })} />
          <Button type="button" variant="outline" onClick={add}><Plus className="mr-1 size-4" />{t("worship.common.add")}</Button>
        </div>
      </CardContent>
    </Card>
  );
}
