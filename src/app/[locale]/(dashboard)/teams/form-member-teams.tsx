import {
  Dialog, DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from "@/components/ui/dialog";
import { Dispatch, SetStateAction, useEffect, useState } from "react";
import { useToast } from "@/components/ui/use-toast";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Loader2, MessageCircleWarning, PopcornIcon, Trash2, TriangleAlert } from "lucide-react";
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useTranslation } from "@/context/i18n-context";

interface Props {
  isDialogOpenMember: boolean
  setIsDialogOpenMember: Dispatch<SetStateAction<boolean>>
  selectedTeamId: number | null
  setSelectedTeamId: Dispatch<SetStateAction<number | null>>
  setOnReload: Dispatch<SetStateAction<number>>
}

interface Member {
  id: number
  email: string
  firstName: string
  lastName: string
}

interface MemberTeams extends Member {
  teamLead: boolean
  memberTeamId: number | null
  color: string
}

export default function FormMemberTeams(
  {
    isDialogOpenMember,
    setIsDialogOpenMember,
    selectedTeamId,
    setSelectedTeamId,
    setOnReload
  }: Props) {

  const [members, setMembers] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedMembers, setSelectedMembers] = useState<MemberTeams[]>([]);
  const { toast } = useToast();
  const { t } = useTranslation();

  const fetchMembers = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/member-teams/members/${selectedTeamId}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json'
        }
      })
      if (!response.ok) {
        throw new Error(t("teams.members_form.error_load_members"))
      }
      const data = await response.json()
      setMembers(data.data || [])

    } catch (e) {
      setError(e instanceof Error ? e.message : t("teams.members_form.error_load_members"));
    } finally {
      setLoading(false);
    }
  }
  const fetchMembersOnTeam = async () => {
    if (!selectedTeamId) return
    try {
      setLoading(true)
      const response = await fetch(`/api/teams/members/${selectedTeamId}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json'
        }
      })
      if (!response.ok) {
        throw new Error(t("teams.members_form.error_load_team_members"))
      }

      const data = await response.json()
      setSelectedMembers((prev) => {
        const existingMembers = prev.map(m => m.id);
        const newMembers = data.data.filter((m: MemberTeams) => !existingMembers.includes(m.id));
        return [...prev, ...newMembers || []];
      });

    } catch (e) {
      setError(e instanceof Error ? e.message : t("teams.members_form.error_load_team_members"));
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (!isDialogOpenMember) return
    fetchMembers()
    fetchMembersOnTeam()
  }, [isDialogOpenMember]);


  const onSave = async () => {
    if (!selectedTeamId) {
      return;
    }

    if (!selectedMembers.length) {
      setError(t("teams.members_form.error_select_one"));
      return;
    }
    setLoading(true);
    try {
      const response = await fetch(`/api/member-teams/members/${selectedTeamId}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          members: selectedMembers
        })
      })

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || t("teams.members_form.error_save_members"));
      }

      toast({
        title: t("teams.members_form.success_save"),
        description: t("teams.members_form.success_save_desc"),
      })

      setOnReload((prev) => prev + 1)

    } catch (e) {

    } finally {
      setLoading(false);
      setIsDialogOpenMember(false);
    }
  }


  return (
    <Dialog open={isDialogOpenMember} onOpenChange={(value) => {
      setSelectedTeamId(null);
      if (!value) {
        setIsDialogOpenMember(value);
        setSelectedMembers([])
      }
    }}>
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
            <AlertDescription>
              {error}
            </AlertDescription>
          </Alert>
        )}
        <div className="flex justify-center h-5">
          {loading && (
            <Loader2 className="h-5 w-5 animate-spin mr-2" />
          )}
        </div>
        <Select onValueChange={(value) => {
          const member = members.find((m: Member) => m.id.toString() === value);
          if (!member) return
          setSelectedMembers((prev) => {
            const isAlreadySelected = prev.some((m) => m.id === member.id);
            if (isAlreadySelected) {
              return prev.filter((m) => m.id !== member.id);
            } else {
              return [...prev, { ...member, teamLead: false, memberTeamId: null }];
            }
          });
          setMembers((prev) => {
            return prev.filter((m) => m.id !== member.id);
          })
        }}>
          <SelectTrigger className="">
            <SelectValue placeholder={t("teams.members_form.select_placeholder")} />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              {members.map((member: Member, index) => (
                <SelectItem key={`${index}-${member.id}`} value={member.id.toString()}>
                  {member.firstName} {member.lastName}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>

        {(!members.length && !selectedMembers.length) ? (
          <div className="flex items-center justify-center mt-4">
            <Alert variant="default">
              <PopcornIcon />
              <AlertTitle>
                {t("teams.members_form.no_members")}
              </AlertTitle>
              <AlertDescription>
                {t("teams.members_form.no_members_desc")}
              </AlertDescription>
            </Alert>
          </div>
        ) : (
          <Alert>
            <MessageCircleWarning />
            <AlertTitle>
              {t("teams.members_form.leaders_info")}
            </AlertTitle>
          </Alert>
        )}

        {selectedMembers.map((member, index) => (
          <div key={index}>
            <div className="flex gap-2">
              <Label
                className="hover:bg-accent/50 w-full flex items-center gap-3 rounded-lg border p-3 has-[[aria-checked=true]]:border-blue-600 has-[[aria-checked=true]]:bg-blue-50 dark:has-[[aria-checked=true]]:border-blue-900 dark:has-[[aria-checked=true]]:bg-blue-950">
                <Checkbox
                  id="toggle-2"
                  checked={member.teamLead}
                  className="data-[state=checked]:border-blue-600 data-[state=checked]:bg-blue-600 data-[state=checked]:text-white dark:data-[state=checked]:border-blue-700 dark:data-[state=checked]:bg-blue-700"
                  onCheckedChange={(value) => {
                    setSelectedMembers((prev) => {
                      return prev.map(m => {
                        return m.id === member.id ? { ...m, teamLead: value === true } : m
                      })
                    });
                  }}
                />
                <div className="flex">
                  <Avatar className="mr-2">
                    <AvatarFallback style={{
                      backgroundColor: member.color,
                    }}>
                      {member.firstName[0]}
                      {member.lastName[0]}
                    </AvatarFallback>
                  </Avatar>
                  <div className="grid gap-1.1 font-normal">
                    <p className="text-sm leading-none font-medium">
                      {member.firstName} {member.lastName}
                    </p>
                    <p className="text-muted-foreground text-sm">
                      {member.email}
                    </p>
                  </div>
                </div>
              </Label>
              <Button variant="outline" onClick={async () => {
                if (member.memberTeamId) {
                  try {
                    const response = await fetch(`/api/member-teams/members/${member.memberTeamId}`, {
                      method: 'DELETE',
                      headers: {
                        'Content-Type': 'application/json'
                      }
                    })

                    if (!response.ok) {
                      throw new Error(t("teams.members_form.error_delete_member"));
                    }

                    setSelectedMembers((prev) => prev.filter(m => m.id !== member.id));
                    setMembers((prev) => [...prev, member]);

                  } catch (e) {
                    setError(e instanceof Error ? e.message : t("teams.members_form.error_delete_member"));
                  } finally {
                    setLoading(false);
                    setIsDialogOpenMember(false);
                  }
                } else {
                  setSelectedMembers((prev) => prev.filter(m => m.id !== member.id));
                  setMembers((prev) => [...prev, member]);
                }
              }}>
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
          <Button type="button" onClick={onSave} disabled={!selectedMembers.length}>{t("teams.members_form.save")}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}