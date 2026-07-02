"use client"

import {
  Dialog, DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from "@/components/ui/dialog"
import { useState } from "react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Loader2, MessageCircleWarning, PopcornIcon, Trash2, TriangleAlert } from "lucide-react"
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { useTranslation } from "@/context/i18n-context"
import { toast } from "sonner"
import { useAvailableTeamMembers } from "@/modules/teams/hooks/useTeamsQueries"
import { useTeamMembersMutations } from "@/modules/teams/hooks/useTeamMembersMutations"
import type { TeamMember } from "@/modules/teams/types"
import type { AvailableMember } from "@/modules/members/types/members"

interface Props {
  open: boolean
  onClose: () => void
  teamId: number | null
  teamChurchId: number | null
  initialMembers: TeamMember[]
}

export default function FormMemberTeams({ open, onClose, teamId, teamChurchId, initialMembers }: Props) {
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([])
  const [prevOpen, setPrevOpen] = useState(open)
  const { t } = useTranslation()

  const { data: availableData, isLoading: isLoadingMembers, error: queryError } = useAvailableTeamMembers(
    teamId,
    teamChurchId,
    open
  )

  const { removeMember, saveMembers, isPending } = useTeamMembersMutations()

  if (open && !prevOpen) {
    setPrevOpen(open)
    setTeamMembers(initialMembers)
  } else if (open !== prevOpen) {
    setPrevOpen(open)
  }

  const memberIdsInTeam = new Set(teamMembers.map(m => m.id))
  const availableMembers = (availableData?.data ?? []).filter(
    (m: AvailableMember) => !memberIdsInTeam.has(m.id)
  )

  const loading = isLoadingMembers || isPending

  const error = queryError?.message
    ?? saveMembers.error?.message
    ?? removeMember.error?.message
    ?? null

  const handleClose = () => {
    setTeamMembers([])
    saveMembers.reset()
    removeMember.reset()
    onClose()
  }

  const handleSelectMember = (value: string) => {
    const member = availableMembers.find((m: AvailableMember) => m.id === value)
    if (!member) return
    setTeamMembers(prev => [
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
    ])
  }

  const handleRemoveMember = (member: TeamMember) => {
    if (member.team_member_id) {
      removeMember.mutate(member.team_member_id, {
        onSuccess: () => {
          setTeamMembers(prev => prev.filter(m => m.id !== member.id))
          handleClose()
        },
      })
    } else {
      setTeamMembers(prev => prev.filter(m => m.id !== member.id))
    }
  }

  const handleToggleLeader = (memberId: string, value: boolean) => {
    setTeamMembers(prev => prev.map(m => m.id === memberId ? { ...m, is_leader: value } : m))
  }

  const onSave = () => {
    if (!teamId) return
    if (!teamMembers.length) return

    saveMembers.mutate(
      { teamId, members: teamMembers },
      {
        onSuccess: () => {
          toast.success(t("teams.members_form.success_save"), { position: 'top-right' })
          handleClose()
        },
      }
    )
  }

  return (
    <Dialog open={open} onOpenChange={(value) => { if (!value) handleClose() }}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>{t("teams.members_form.title")}</DialogTitle>
          {!error && <DialogDescription>{t("teams.members_form.desc")}</DialogDescription>}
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
            <SelectValue placeholder={t("teams.members_form.select_placeholder")} />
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
          <Alert variant="default">
            <PopcornIcon />
            <AlertTitle>{t("teams.members_form.no_members")}</AlertTitle>
            <AlertDescription>{t("teams.members_form.no_members_desc")}</AlertDescription>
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
              <Label className="hover:bg-accent/50 w-full flex items-center gap-3 rounded-lg border p-3 has-[[aria-checked=true]]:border-blue-600 has-[[aria-checked=true]]:bg-blue-50 dark:has-[[aria-checked=true]]:border-blue-900 dark:has-[[aria-checked=true]]:bg-blue-950">
                <Checkbox
                  checked={member.is_leader}
                  className="data-[state=checked]:border-blue-600 data-[state=checked]:bg-blue-600 data-[state=checked]:text-white dark:data-[state=checked]:border-blue-700 dark:data-[state=checked]:bg-blue-700"
                  onCheckedChange={(value) => handleToggleLeader(member.id, value === true)}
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
                    <p className="text-muted-foreground text-sm">{member.email}</p>
                  </div>
                </div>
              </Label>
              <Button variant="outline" onClick={() => handleRemoveMember(member)}>
                <Trash2 />
              </Button>
            </div>
            <Separator className="mt-2" />
          </div>
        ))}

        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline" onClick={handleClose}>{t("teams.members_form.cancel")}</Button>
          </DialogClose>
          <Button type="button" onClick={onSave} disabled={!teamMembers.length || loading}>
            {t("teams.members_form.save")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
