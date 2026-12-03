"use client";

import { useMemo, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertTriangle } from "lucide-react";
import { toast } from "@/lib/toast";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ApiRequestError } from "@/lib/api/baseApi";
import { useTranslation } from "@/context/i18n-context";
import { useWorshipPositions, useWorshipTeams } from "../../hooks/useWorshipSettings";
import { useWorshipPlanAvailability } from "../../hooks/useWorshipPlans";
import { useWorshipPlanDetailMutations } from "../../hooks/useWorshipPlanDetailMutations";
import { createAssignMemberSchema } from "../../validations";
import { AvailabilityBadge } from "../shared/worship-status-badge";

interface ConflictItem { type?: string; detail?: string; }
interface ConflictState { memberId: number; teamId: number; message: string; items: ConflictItem[]; }
interface Props { open: boolean; planId: string; churchId: number; onClose: () => void; }

export function PlanAssignDialog({ open, planId, churchId, onClose }: Props) {
  const { t } = useTranslation();
  const { data: positionsData } = useWorshipPositions(churchId);
  const { data: teamsData } = useWorshipTeams(churchId);
  const { data: availData } = useWorshipPlanAvailability(planId, open);
  const { assignMember } = useWorshipPlanDetailMutations(planId);
  const [conflict, setConflict] = useState<ConflictState | null>(null);
  const form = useForm({
    resolver: zodResolver(createAssignMemberSchema(t)),
    defaultValues: { member_id: "", worship_position_id: "" },
  });

  const candidates = useMemo(() => {
    const availMap = new Map((availData?.data ?? []).map((e) => [e.member_id, e]));
    const rank = { available: 0, busy: 1, unavailable: 2 };
    const seen = new Set<number>();
    const list: { memberId: number; name: string; teamId: number; teamName: string; status: "available" | "busy" | "unavailable"; detail: string | null }[] = [];
    for (const team of teamsData?.data ?? []) {
      for (const m of team.attributes.members) {
        if (seen.has(m.member_id)) continue;
        seen.add(m.member_id);
        const av = availMap.get(m.member_id);
        list.push({ memberId: m.member_id, name: m.full_name, teamId: Number(team.id), teamName: team.attributes.name, status: av?.status ?? "available", detail: av?.detail ?? null });
      }
    }
    return list.sort((a, b) => rank[a.status] - rank[b.status] || a.name.localeCompare(b.name));
  }, [teamsData, availData]);

  const submitAssign = async (memberId: number, teamId: number, positionId: string, force = false) => {
    try {
      await assignMember.mutateAsync({ member_id: memberId, worship_position_id: Number(positionId), worship_team_id: teamId, force });
      setConflict(null);
      form.reset();
      onClose();
    } catch (e) {
      if (e instanceof ApiRequestError && e.status === 409) {
        const items = ((e.details as { conflicts?: ConflictItem[] } | undefined)?.conflicts ?? []);
        setConflict({ memberId, teamId, message: e.message, items });
      } else if (e instanceof Error) toast.error(e.message);
    }
  };

  const handlePickCandidate = (memberId: number, teamId: number) => {
    form.setValue("member_id", String(memberId), { shouldValidate: true });
    void form.handleSubmit((vals) => submitAssign(memberId, teamId, vals.worship_position_id, false))();
  };

  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o) { setConflict(null); form.reset(); onClose(); } }}>
      <DialogContent className="max-w-lg">
        <DialogHeader><DialogTitle>{t("worship.plans.team.assign")}</DialogTitle></DialogHeader>
        <div className="space-y-4">
          <Controller name="worship_position_id" control={form.control} render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel>{t("worship.plans.team.position")}</FieldLabel>
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger><SelectValue placeholder={t("worship.plans.team.position_placeholder")} /></SelectTrigger>
                <SelectContent>{(positionsData?.data ?? []).map((p) => <SelectItem key={p.id} value={p.id}>{p.attributes.name}</SelectItem>)}</SelectContent>
              </Select>
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )} />
          {conflict && (
            <div className="space-y-2 rounded-lg border border-destructive/40 bg-destructive/5 p-3 text-sm">
              <p className="flex items-center gap-1.5 font-medium text-destructive"><AlertTriangle className="size-4" />{conflict.message}</p>
              {conflict.items.map((c, idx) => (
                <p key={idx} className="text-xs text-muted-foreground">{c.detail || c.type}</p>
              ))}
              <div className="flex gap-2">
                <Button size="sm" variant="outline" onClick={() => setConflict(null)}>{t("worship.common.cancel")}</Button>
                <Button size="sm" variant="destructive" disabled={assignMember.isPending} onClick={() => submitAssign(conflict.memberId, conflict.teamId, form.getValues("worship_position_id"), true)}>{t("worship.plans.team.force_assign")}</Button>
              </div>
            </div>
          )}
          <div className="max-h-72 divide-y overflow-y-auto rounded-lg border">
            {candidates.length === 0 ? (
              <p className="p-4 text-center text-sm text-muted-foreground">{t("worship.plans.team.no_candidates")}</p>
            ) : candidates.map((c) => (
              <button key={c.memberId} type="button" disabled={assignMember.isPending} onClick={() => handlePickCandidate(c.memberId, c.teamId)} className="flex w-full items-center justify-between gap-2 p-3 text-left transition-colors hover:bg-muted/60">
                <div><p className="text-sm font-medium">{c.name}</p><p className="text-xs text-muted-foreground">{c.teamName}{c.detail ? ` · ${c.detail}` : ""}</p></div>
                <AvailabilityBadge status={c.status} detail={c.detail} />
              </button>
            ))}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
