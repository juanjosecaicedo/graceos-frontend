import { ColumnDef } from "@tanstack/react-table"
import { Avatar, AvatarFallback, AvatarGroup, AvatarGroupCount } from "@/components/ui/avatar"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { ColorDot } from "@/components/ui/color-dot"
import { Plus } from "lucide-react"
import type { TeamAttributes, TeamMemberData, TeamMember } from "@/modules/teams/types"
import type { ApiResource } from "@/types/Api"
import CellChurch from "@/components/cell-chruch"
import { getInitials } from "@/lib/utils"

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
      cell: ({ row }) => {
        const { color } = row.original.attributes;
        return (
          <div className="flex items-center gap-2">
            <ColorDot color={color} />
            {row.original.attributes.name}
          </div>
        )
      },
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
          <AvatarGroup
            className="cursor-pointer"
            title={t("teams.table.add_member")}
            onClick={() => onManageMembers(
              Number(team.id),
              team.attributes.church_id,
              members.map(toTeamMember)
            )}
          >
            {members.map(m => (
              <Tooltip key={m.id}>
                <TooltipTrigger asChild>
                  <Avatar className="h-8 w-8">
                    <AvatarFallback
                      className="text-xs uppercase"
                      style={{ backgroundColor: m.attributes.member.data.color }}
                    >
                      {getInitials(`${m.attributes.member.data.first_name} ${m.attributes.member.data.last_name}`)}
                    </AvatarFallback>
                  </Avatar>
                </TooltipTrigger>
                <TooltipContent>
                  {m.attributes.member.data.first_name} {m.attributes.member.data.last_name}
                  {m.attributes.is_leader && " ★"}
                </TooltipContent>
              </Tooltip>
            ))}
            <AvatarGroupCount className="h-8 w-8">
              <Plus className="h-4 w-4" />
            </AvatarGroupCount>
          </AvatarGroup>
        )
      },
    },
  ]
}
