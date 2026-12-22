import type { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import { AttendanceResource } from "@/modules/attendances/types";
import { CalendarClock } from "lucide-react";
import UserAvatar from "@/components/user-avatar";
import CellChurch from "@/components/cell-chruch";

export const getAttendanceColumns = (
  t: (key: string, params?: Record<string, string | number>) => string,
): ColumnDef<AttendanceResource>[] => [
  {
    accessorKey: "attributes.member",
    header: t("attendances.table.member"),
    cell: ({ row }) => {
      const member = row.original.attributes.member?.data;
      if (!member) return <span className="text-muted-foreground">—</span>;
      return (
        <div className="flex items-center gap-2">
          <UserAvatar
            name={`${member.first_name} ${member.last_name}`}
            color={member.color}
            avatar={member.avatar_url ?? undefined}
          />
          <div>
            <p className="font-medium">
              {member.first_name} {member.last_name}
            </p>
            {member.email && (
              <p className="text-xs text-muted-foreground">{member.email}</p>
            )}
          </div>
        </div>
      );
    },
  },
  {
    id: "reference",
    header: t("attendances.table.reference"),
    cell: ({ row }) => {
      const { service, event } = row.original.attributes;
      if (service?.data) {
        return (
          <div>
            <Badge variant="secondary" className="mb-1">
              {t("attendances.table.service")}
            </Badge>
            <p className="text-sm">{service.data.name}</p>
          </div>
        );
      }
      if (event?.data) {
        return (
          <div>
            <Badge variant="outline" className="mb-1">
              <CalendarClock className="h-3 w-3 mr-2" />
              {t("attendances.table.event")}
            </Badge>
            <p className="text-sm">{event.data.title}</p>
          </div>
        );
      }
      return <span className="text-muted-foreground">—</span>;
    },
  },
  {
    accessorKey: "attributes.church",
    header: t("attendances.table.church"),
    cell: ({ row }) => {
      const church = row.original.attributes.church?.data;
      return church ? (
        <CellChurch
          name={church.name}
          address={church.address}
          email={church.email}
          id={church.id}
        />
      ) : (
        <span className="text-muted-foreground">—</span>
      );
    },
  },
  {
    accessorKey: "attributes.created_at",
    header: t("attendances.table.registered"),
    cell: ({ row }) => (
      <span className="text-sm text-muted-foreground">
        {row.original.attributes.created_at}
      </span>
    ),
  },
];

export const attendanceColumns = getAttendanceColumns((key) => key);
