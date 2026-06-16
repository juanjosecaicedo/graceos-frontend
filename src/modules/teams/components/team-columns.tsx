import { ColumnDef } from "@tanstack/react-table"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { Plus, UserPen } from "lucide-react"
import type { TeamAttributes, TeamMemberData, TeamMember } from "@/modules/teams/types"
import type { ApiResource } from "@/types/Api"
import CellChurch from "@/components/cell-chruch"

type Team = ApiResource<TeamAttributes> & { id: string }

function toTeamMember(item: TeamMemberData): TeamMember {
  return {
    team_member_id: item.id,
    id: String(item.attributes.member_id),
    first_name: item.attributes.member.data.first_name,
    last_name: item.attributes.member.data.last_name,
    email: item.attributes.member.data.email,
    color: item.attributes.member.data.color,
    is_leader: item.attributes.is_leader,
  }
}

interface Options {
  t: (key: string) => string
  onManageMembers: (teamId: number, churchId: number, members: TeamMember[]) => void
}

export function getTeamColumns({ t, onManageMembers }: Options): ColumnDef<Team>[] {
  return [
    {
      accessorKey: 'attributes.name',
      id: 'name',
      header: t("teams.table.name"),
      cell: ({ row }) => row.original.attributes.name,
    },
    {
      accessorKey: "attributes.church",
      header: "Iglesia",
      cell: ({ row }) => {
        const { church } = row.original.attributes
        return (
          <CellChurch
            id={row.original.attributes.church_id}
            name={church?.data.name}
            address={church?.data.address}
            email={church?.data.email}
          />
        )
      },
    },
    {
      id: 'members',
      header: t("teams.table.members"),
      cell: ({ row }) => {
        const team = row.original
        const members = team.attributes.members ?? []
        return (
          <div className="flex items-center gap-1">
            {members.map(m => (
              <Tooltip key={m.id}>
                <TooltipTrigger asChild>
                  <Avatar className="ring-background ring-2 h-8 w-8">
                    <AvatarFallback
                      className="text-xs"
                      style={{ backgroundColor: m.attributes.member.data.color }}
                    >
                      {m.attributes.member.data.first_name[0]}
                      {m.attributes.member.data.last_name[0]}
                    </AvatarFallback>
                  </Avatar>
                </TooltipTrigger>
                <TooltipContent>
                  {m.attributes.member.data.first_name} {m.attributes.member.data.last_name}
                  {m.attributes.is_leader && " ★"}
                </TooltipContent>
              </Tooltip>
            ))}
            <Button
              className="rounded-full h-8 w-8"
              title={t("teams.table.add_member")}
              variant="outline"
              onClick={() => onManageMembers(
                Number(team.id),
                team.attributes.church_id,
                members.map(toTeamMember)
              )}
            >
              {members.length > 0 ? <UserPen className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
            </Button>
          </div>
        )
      },
    },
  ]
}
