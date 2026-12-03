"use client";

import { useState } from "react";
import {
  Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { useTranslation } from "@/context/i18n-context";
import { toast } from "@/lib/toast";
import { useAvailableTeamMembers } from "@/modules/teams/hooks/useTeamsQueries";
import { useTeamMembersMutations } from "@/modules/teams/hooks/useTeamMembersMutations";
import { TeamMemberItem } from "./team-member-item";
import { TeamMemberSelect } from "./team-member-select";
import type { TeamMember } from "@/modules/teams/types";
import type { AvailableMember } from "@/modules/members/types/members";

interface Props {
  open: boolean;
  onClose: () => void;
  teamId: number | null;
  teamChurchId: number | null;
  initialMembers: TeamMember[];
}

export default function FormMemberTeams({ open, onClose, teamId, teamChurchId, initialMembers }: Props) {
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [prevOpen, setPrevOpen] = useState(open);
  const { t } = useTranslation();

  const { data: availableData, isLoading: isLoadingMembers, error: queryError } = useAvailableTeamMembers(teamId, teamChurchId, open);
  const { removeMember, saveMembers, isPending } = useTeamMembersMutations();

  if (open && !prevOpen) { setPrevOpen(open); setTeamMembers(initialMembers); }
  else if (open !== prevOpen) { setPrevOpen(open); }

  const memberIdsInTeam = new Set(teamMembers.map((m) => m.id));
  const availableMembers = (availableData?.data ?? []).filter((m: AvailableMember) => !memberIdsInTeam.has(m.id));
  const loading = isLoadingMembers || isPending;
  const error = queryError?.message ?? saveMembers.error?.message ?? removeMember.error?.message ?? null;

  const handleClose = () => { setTeamMembers([]); saveMembers.reset(); removeMember.reset(); onClose(); };

  const handleSelectMember = (val: string) => {
    const m = availableMembers.find((item: AvailableMember) => item.id === val);
    if (!m) return;
    setTeamMembers((prev) => [...prev, {
      team_member_id: null, id: m.id, first_name: m.first_name, last_name: m.last_name,
      email: m.email, color: m.color ?? "#ccc", is_leader: false,
    }]);
  };

  const handleRemoveMember = (m: TeamMember) => {
    if (m.team_member_id) {
      removeMember.mutate(m.team_member_id, {
        onSuccess: () => { setTeamMembers((prev) => prev.filter((item) => item.id !== m.id)); handleClose(); },
      });
    } else { setTeamMembers((prev) => prev.filter((item) => item.id !== m.id)); }
  };

  const onSave = () => {
    if (!teamId || !teamMembers.length) return;
    saveMembers.mutate({ teamId, members: teamMembers }, {
      onSuccess: () => { toast.success(t("teams.members_form.success_save")); handleClose(); },
    });
  };

  return (
    <Dialog open={open} onOpenChange={(v) => { if (!v) handleClose(); }}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>{t("teams.members_form.title")}</DialogTitle>
          {!error && <DialogDescription>{t("teams.members_form.desc")}</DialogDescription>}
        </DialogHeader>
        {error && <Alert variant="destructive"><TriangleAlert className="size-4" /><AlertTitle>{t("teams.members_form.warning")}</AlertTitle><AlertDescription>{error}</AlertDescription></Alert>}
        <div className="flex flex-col gap-4 py-1">
          <TeamMemberSelect availableMembers={availableMembers} onSelectMember={handleSelectMember} hasMembers={!!teamMembers.length} t={t} />
          <div className="flex flex-col gap-2 max-h-[300px] overflow-y-auto pr-1">
            {teamMembers.map((m, idx) => (
              <TeamMemberItem key={`${m.id}-${idx}`} member={m} onToggleLeader={(id, v) => setTeamMembers((prev) => prev.map((item) => (item.id === id ? { ...item, is_leader: v } : item)))} onRemoveMember={handleRemoveMember} t={t} />
            ))}
          </div>
        </div>
        <DialogFooter className="pt-2">
          <DialogClose asChild><Button variant="outline" onClick={handleClose}>{t("teams.members_form.cancel")}</Button></DialogClose>
          <Button type="button" onClick={onSave} disabled={!teamMembers.length || loading}>
            {loading ? <><Spinner data-icon="inline-start" />{t("teams.form.submitting")}</> : t("teams.members_form.save")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
