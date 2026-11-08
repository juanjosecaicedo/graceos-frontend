import type { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import { CourseEnrollmentResource } from "@/modules/schools-training/types";

export const getEnrollmentColumns = (
  t: (key: string, params?: Record<string, string | number>) => string
): ColumnDef<CourseEnrollmentResource>[] => [
  {
    accessorKey: "attributes.member_name",
    header: t("schools.enrollments.member_name"),
    cell: ({ row }) => (
      <span className="font-medium text-foreground">
        {row.original.attributes.member_name || `ID #${row.original.attributes.member_id}`}
      </span>
    ),
  },
  {
    accessorKey: "attributes.enrolled_at",
    header: t("schools.enrollments.enrolled_at"),
    cell: ({ row }) => (
      <span className="text-xs text-muted-foreground">{row.original.attributes.enrolled_at}</span>
    ),
  },
  {
    accessorKey: "attributes.status",
    header: t("schools.enrollments.status"),
    cell: ({ row }) => {
      const status = row.original.attributes.status;
      const variant = status === "complete" ? "default" : status === "canceled" ? "destructive" : "secondary";
      return (
        <Badge variant={variant} className="text-xs">
          {t(`schools.enrollments.status_${status}`)}
        </Badge>
      );
    },
  },
  {
    accessorKey: "attributes.progress",
    header: t("schools.enrollments.progress"),
    cell: ({ row }) => (
      <div className="flex items-center gap-2">
        <span className="text-xs font-semibold">{row.original.attributes.progress}%</span>
      </div>
    ),
  },
  {
    accessorKey: "attributes.completed_at",
    header: t("schools.enrollments.completed_at"),
    cell: ({ row }) => (
      <span className="text-xs text-muted-foreground">{row.original.attributes.completed_at ?? "—"}</span>
    ),
  },
  {
    id: "metadata",
    header: t("schools.table.metadata"),
    cell: ({ row }) => {
      const { created_at, updated_at } = row.original.attributes;
      return (
        <div className="text-xs text-muted-foreground">
          <div>{t("schools.table.created_at")}: {created_at}</div>
          <div>{t("schools.table.updated_at")}: {updated_at}</div>
        </div>
      );
    },
  },
];

export const enrollmentColumns = getEnrollmentColumns((key) => key);
