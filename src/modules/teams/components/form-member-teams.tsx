"use client";

import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useState } from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { PopcornIcon, Trash2, TriangleAlert, Star } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Spinner } from "@/components/ui/spinner";
import UserAvatar from "@/components/user-avatar";
import { useTranslation } from "@/context/i18n-context";
import { toast } from "sonner";
import { useAvailableTeamMembers } from "@/modules/teams/hooks/useTeamsQueries";
import { useTeamMembersMutations } from "@/modules/teams/hooks/useTeamMembersMutations";
import type { TeamMember } from "@/modules/teams/types";
import type { AvailableMember } from "@/modules/members/types/members";

interface Props {
  open: boolean;
  onClose: () => void;
  teamId: number | null;
  teamChurchId: number | null;
  initialMembers: TeamMember[];
}

export default function FormMemberTeams({
  open,
  onClose,
  teamId,
  teamChurchId,
  initialMembers,
}: Props) {
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [prevOpen, setPrevOpen] = useState(open);
  const { t } = useTranslation();

  const {
    data: availableData,
    isLoading: isLoadingMembers,
    error: queryError,
  } = useAvailableTeamMembers(teamId, teamChurchId, open);

  const { removeMember, saveMembers, isPending } = useTeamMembersMutations();

  if (open && !prevOpen) {
    setPrevOpen(open);
    setTeamMembers(initialMembers);
  } else if (open !== prevOpen) {
    setPrevOpen(open);
  }

  const memberIdsInTeam = new Set(teamMembers.map((m) => m.id));
  const availableMembers = (availableData?.data ?? []).filter(
    (m: AvailableMember) => !memberIdsInTeam.has(m.id),
  );

  const loading = isLoadingMembers || isPending;

  const error =
    queryError?.message ??
    saveMembers.error?.message ??
    removeMember.error?.message ??
    null;

  const handleClose = () => {
    setTeamMembers([]);
    saveMembers.reset();
    removeMember.reset();
    onClose();
  };

  const handleSelectMember = (value: string) => {
    const member = availableMembers.find(
      (m: AvailableMember) => m.id === value,
    );
    if (!member) return;
    setTeamMembers((prev) => [
      ...prev,
      {
        team_member_id: null,
        id: member.id,
        first_name: member.first_name,
        last_name: member.last_name,
        email: member.email,
        color: member.color ?? "#ccc",
        is_leader: false,
      },
    ]);
  };

  const handleRemoveMember = (member: TeamMember) => {
    if (member.team_member_id) {
      removeMember.mutate(member.team_member_id, {
        onSuccess: () => {
          setTeamMembers((prev) => prev.filter((m) => m.id !== member.id));
          handleClose();
        },
      });
    } else {
      setTeamMembers((prev) => prev.filter((m) => m.id !== member.id));
    }
  };

  const handleToggleLeader = (memberId: string, value: boolean) => {
    setTeamMembers((prev) =>
      prev.map((m) => (m.id === memberId ? { ...m, is_leader: value } : m)),
    );
  };

  const onSave = () => {
    if (!teamId) return;
    if (!teamMembers.length) return;

    saveMembers.mutate(
      { teamId, members: teamMembers },
      {
        onSuccess: () => {
          toast.success(t("teams.members_form.success_save"), {
            position: "top-right",
          });
          handleClose();
        },
      },
    );
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(value) => {
        if (!value) handleClose();
      }}
    >
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>{t("teams.members_form.title")}</DialogTitle>
          {!error && (
            <DialogDescription>
              {t("teams.members_form.desc")}
            </DialogDescription>
          )}
        </DialogHeader>

        {error && (
          <Alert variant="destructive">
            <TriangleAlert className="size-4" />
            <AlertTitle>{t("teams.members_form.warning")}</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <div className="flex flex-col gap-4 py-1">
          <Select onValueChange={handleSelectMember}>
            <SelectTrigger>
              <SelectValue
                placeholder={t("teams.members_form.select_placeholder")}
              />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {availableMembers.map((member: AvailableMember) => (
                  <SelectItem key={member.id} value={member.id}>
                    {member.first_name} {member.last_name}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>

          {!availableMembers.length && !teamMembers.length ? (
            <Alert variant="default" className="border-border">
              <PopcornIcon className="size-4" />
              <AlertTitle>{t("teams.members_form.no_members")}</AlertTitle>
              <AlertDescription>
                {t("teams.members_form.no_members_desc")}
              </AlertDescription>
            </Alert>
          ) : (
            <p className="text-xs text-muted-foreground">
              {t("teams.members_form.leaders_info")}
            </p>
          )}

          <div className="flex flex-col gap-2 max-h-[300px] overflow-y-auto pr-1">
            {teamMembers.map((member, index) => {
              const fullName = `${member.first_name} ${member.last_name}`;
              return (
                <div
                  key={`${member.id}-${index}`}
                  className="flex items-center gap-2"
                >
                  <Label className="hover:bg-accent/40 flex-1 flex items-center gap-3 rounded-xl border border-border p-3 cursor-pointer has-aria-checked:border-primary has-aria-checked:bg-primary/5 transition-all">
                    <Checkbox
                      checked={member.is_leader}
                      onCheckedChange={(value) =>
                        handleToggleLeader(member.id, value === true)
                      }
                    />
                    <UserAvatar
                      name={fullName}
                      color={member.color}
                      className="size-9 font-semibold text-xs shrink-0"
                    />
                    <div className="flex flex-col gap-0.5 min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <p className="text-xs font-semibold leading-none truncate text-foreground">
                          {fullName}
                        </p>
                        {member.is_leader && (
                          <Badge
                            variant="outline"
                            className="text-[10px] font-mono py-0 px-1.5 bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30 flex items-center gap-1 shrink-0"
                          >
                            <Star className="size-3 fill-amber-500 text-amber-500" />
                            Líder
                          </Badge>
                        )}
                      </div>
                      {member.email && (
                        <p className="text-xs text-muted-foreground truncate">
                          {member.email}
                        </p>
                      )}
                    </div>
                  </Label>
                  <Button
                    variant="outline"
                    size="icon-sm"
                    className="size-9 shrink-0 text-muted-foreground hover:text-destructive hover:border-destructive/40"
                    onClick={() => handleRemoveMember(member)}
                  >
                    <Trash2 className="size-4 text-destructive" />
                  </Button>
                </div>
              );
            })}
          </div>
        </div>

        <DialogFooter className="pt-2">
          <DialogClose asChild>
            <Button variant="outline" onClick={handleClose}>
              {t("teams.members_form.cancel")}
            </Button>
          </DialogClose>
          <Button
            type="button"
            onClick={onSave}
            disabled={!teamMembers.length || loading}
          >
            {loading ? (
              <>
                <Spinner data-icon="inline-start" />
                {t("teams.form.submitting")}
              </>
            ) : (
              t("teams.members_form.save")
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
