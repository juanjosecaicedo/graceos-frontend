import { ColumnDef } from "@tanstack/react-table";
import Link from "next/link";
import { ColorDot } from "@/components/ui/color-dot";
import CellChurch from "@/components/cell-chruch";
import type { TeamResource } from "@/modules/teams/types";
import { TeamLeadersCell } from "./team-leaders-cell";
import { TeamMembersCell } from "./team-members-cell";

export function getTeamColumns(t: (key: string) => string): ColumnDef<TeamResource>[] {
  return [
    {
      accessorKey: "attributes.name",
      id: "name",
      header: t("teams.table.name"),
      cell: ({ row }) => (
        <Link
          href={`/teams/${row.original.id}`}
          onClick={(e) => e.stopPropagation()}
          className="flex items-center gap-2 font-medium hover:underline"
        >
          <ColorDot color={row.original.attributes.color} />
          {row.original.attributes.name}
        </Link>
      ),
    },
    {
      id: "church",
      header: t("teams.table.church"),
      cell: ({ row }) => {
        const { church, church_id } = row.original.attributes;
        return <CellChurch id={church_id} name={church?.data.name} address={church?.data.address} email={church?.data.email} />;
      },
    },
    {
      id: "leaders",
      header: t("teams.table.leaders"),
      cell: ({ row }) => <TeamLeadersCell team={row.original} />,
    },
    {
      id: "members",
      header: t("teams.table.members"),
      cell: ({ row }) => <TeamMembersCell team={row.original} />,
    },
  ];
}
