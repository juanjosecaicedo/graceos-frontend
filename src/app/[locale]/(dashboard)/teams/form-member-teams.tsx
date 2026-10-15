import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Dispatch, SetStateAction, useEffect, useState } from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  Loader2,
  MessageCircleWarning,
  PopcornIcon,
  Trash2,
  TriangleAlert,
} from "lucide-react";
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
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useTranslation } from "@/context/i18n-context";
import { toast } from "sonner";

export interface TeamMember {
  team_member_id: string | null;
  id: string;
  first_name: string;
  last_name: string;
  email: string | null;
  color: string;
  is_leader: boolean;
}

interface AvailableMember {
  id: string;
  first_name: string;
  last_name: string;
  email: string | null;
  color?: string;
}

interface Props {
  isDialogOpenMember: boolean;
  setIsDialogOpenMember: Dispatch<SetStateAction<boolean>>;
  selectedTeamId: number | null;
  setSelectedTeamId: Dispatch<SetStateAction<number | null>>;
  initialTeamMembers: TeamMember[];
  teamChurchId: number | null;
  setOnReload: Dispatch<SetStateAction<number>>;
}

export default function FormMemberTeams({
  isDialogOpenMember,
  setIsDialogOpenMember,
  selectedTeamId,
  setSelectedTeamId,
  initialTeamMembers,
  teamChurchId,
  setOnReload,
}: Props) {
  const [availableMembers, setAvailableMembers] = useState<AvailableMember[]>(
    [],
  );
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { t } = useTranslation();

  useEffect(() => {
    if (!isDialogOpenMember || !selectedTeamId) return;

    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const qs = teamChurchId ? `?church_id=${teamChurchId}` : "";
        const response = await fetch(`/api/members/available${qs}`);
        if (!response.ok)
          throw new Error(t("teams.members_form.error_load_members"));
        const data = await response.json();
        const all = (data.data ?? []) as AvailableMember[];

        const currentIds = new Set(initialTeamMembers.map((m) => m.id));
        setTeamMembers(initialTeamMembers);
        setAvailableMembers(all.filter((m) => !currentIds.has(m.id)));
      } catch (e) {
        setError(
          e instanceof Error
            ? e.message
            : t("teams.members_form.error_load_members"),
        );
      } finally {
        setLoading(false);
      }
    };

    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isDialogOpenMember, selectedTeamId]);

  const handleSelectMember = (value: string) => {
    const member = availableMembers.find((m) => m.id === value);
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
    setAvailableMembers((prev) => prev.filter((m) => m.id !== member.id));
  };

  const handleRemoveMember = async (member: TeamMember) => {
    if (member.team_member_id) {
      setLoading(true);
      try {
        const response = await fetch(
          `/api/team-members/${member.team_member_id}`,
          {
            method: "DELETE",
          },
        );
        if (!response.ok) {
          const err = await response.json();
          throw new Error(
            err.message || t("teams.members_form.error_delete_member"),
          );
        }
        setTeamMembers((prev) => prev.filter((m) => m.id !== member.id));
        setAvailableMembers((prev) => [
          ...prev,
          {
            id: member.id,
            first_name: member.first_name,
            last_name: member.last_name,
            email: member.email,
            color: member.color,
          },
        ]);
        setOnReload((prev) => prev + 1);
      } catch (e) {
        setError(
          e instanceof Error
            ? e.message
            : t("teams.members_form.error_delete_member"),
        );
      } finally {
        setLoading(false);
        setIsDialogOpenMember(false);
      }
    } else {
      setTeamMembers((prev) => prev.filter((m) => m.id !== member.id));
      setAvailableMembers((prev) => [
        ...prev,
        {
          id: member.id,
          first_name: member.first_name,
          last_name: member.last_name,
          email: member.email,
          color: member.color,
        },
      ]);
    }
  };

  const handleToggleLeader = (memberId: string, value: boolean) => {
    setTeamMembers((prev) =>
      prev.map((m) => (m.id === memberId ? { ...m, is_leader: value } : m)),
    );
  };

  const onSave = async () => {
    if (!selectedTeamId) return;
    if (!teamMembers.length) {
      setError(t("teams.members_form.error_select_one"));
      return;
    }

    setLoading(true);
    try {
      const newMembers = teamMembers.filter((m) => !m.team_member_id);
      const existingMembers = teamMembers.filter((m) => m.team_member_id);

      if (newMembers.length > 0) {
        const response = await fetch("/api/team-members/bulk", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            team_id: selectedTeamId,
            member_ids: newMembers.map((m) => Number(m.id)),
            is_leader: false,
          }),
        });
        if (!response.ok) {
          const err = await response.json();
          throw new Error(
            err.message || t("teams.members_form.error_save_members"),
          );
        }
      }

      await Promise.all(
        existingMembers.map((m) =>
          fetch(`/api/team-members/${m.team_member_id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ is_leader: m.is_leader }),
          }),
        ),
      );

      toast.success(t("teams.members_form.success_save"), {
        description: t("teams.members_form.success_save_desc"),
      });
      setOnReload((prev) => prev + 1);
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : t("teams.members_form.error_save_members"),
      );
    } finally {
      setLoading(false);
      setIsDialogOpenMember(false);
    }
  };

  return (
    <Dialog
      open={isDialogOpenMember}
      onOpenChange={(value) => {
        setSelectedTeamId(null);
        if (!value) {
          setIsDialogOpenMember(false);
          setTeamMembers([]);
          setAvailableMembers([]);
          setError(null);
        }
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
            <TriangleAlert />
            <AlertTitle>{t("teams.members_form.warning")}</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <div className="flex justify-center h-5">
          {loading && <Loader2 className="h-5 w-5 animate-spin mr-2" />}
        </div>

        <Select onValueChange={handleSelectMember}>
          <SelectTrigger>
            <SelectValue
              placeholder={t("teams.members_form.select_placeholder")}
            />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              {availableMembers.map((member) => (
                <SelectItem key={member.id} value={member.id}>
                  {member.first_name} {member.last_name}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>

        {!availableMembers.length && !teamMembers.length ? (
          <Alert variant="default">
            <PopcornIcon />
            <AlertTitle>{t("teams.members_form.no_members")}</AlertTitle>
            <AlertDescription>
              {t("teams.members_form.no_members_desc")}
            </AlertDescription>
          </Alert>
        ) : (
          <Alert>
            <MessageCircleWarning />
            <AlertTitle>{t("teams.members_form.leaders_info")}</AlertTitle>
          </Alert>
        )}

        {teamMembers.map((member, index) => (
          <div key={`${member.id}-${index}`}>
            <div className="flex gap-2">
              <Label className="hover:bg-accent/50 w-full flex items-center gap-3 rounded-lg border p-3 has-aria-checked:border-blue-600 has-aria-checked:bg-blue-50 dark:has-aria-checked:border-blue-900 dark:has-aria-checked:bg-blue-950">
                <Checkbox
                  checked={member.is_leader}
                  className="data-[state=checked]:border-blue-600 data-[state=checked]:bg-blue-600 data-[state=checked]:text-white dark:data-[state=checked]:border-blue-700 dark:data-[state=checked]:bg-blue-700"
                  onCheckedChange={(value) =>
                    handleToggleLeader(member.id, value === true)
                  }
                />
                <div className="flex">
                  <Avatar className="mr-2">
                    <AvatarFallback style={{ backgroundColor: member.color }}>
                      {member.first_name[0]}
                      {member.last_name[0]}
                    </AvatarFallback>
                  </Avatar>
                  <div className="grid gap-1.1 font-normal">
                    <p className="text-sm leading-none font-medium">
                      {member.first_name} {member.last_name}
                    </p>
                    <p className="text-muted-foreground text-sm">
                      {member.email}
                    </p>
                  </div>
                </div>
              </Label>
              <Button
                variant="outline"
                onClick={() => handleRemoveMember(member)}
              >
                <Trash2 />
              </Button>
            </div>
            <Separator className="mt-2" />
          </div>
        ))}

        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">{t("teams.members_form.cancel")}</Button>
          </DialogClose>
          <Button
            type="button"
            onClick={onSave}
            disabled={!teamMembers.length || loading}
          >
            {t("teams.members_form.save")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
