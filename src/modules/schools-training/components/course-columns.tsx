import Link from "next/link";
import type { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import { CourseResource } from "@/modules/schools-training/types";

const STATUS_VARIANTS: Record<string, "default" | "secondary" | "outline"> = {
  active: "default",
  inactive: "secondary",
};

export const getCourseColumns = (
  t: (key: string, params?: Record<string, string | number>) => string,
  locale?: string,
): ColumnDef<CourseResource>[] => [
  {
    accessorKey: "attributes.name",
    header: t("schools.table.name"),
    cell: ({ row }) => {
      const href = locale ? `/${locale}/schools-training/${row.original.id}` : `/schools-training/${row.original.id}`;
      return (
        <Link href={href} className="font-medium text-foreground hover:text-primary hover:underline transition-colors">
          {row.original.attributes.name}
        </Link>
      );
    },
  },
  {
    accessorKey: "attributes.description",
    header: t("schools.table.description"),
    cell: ({ row }) => (
      <p className="text-xs text-muted-foreground max-w-xs truncate">
        {row.original.attributes.description ?? "—"}
      </p>
    ),
  },
  {
    id: "tutors",
    header: t("schools.table.tutors"),
    cell: ({ row }) => {
      const tutors = row.original.attributes.tutors ?? [];
      if (tutors.length === 0) return <span className="text-xs text-muted-foreground">—</span>;
      return (
        <div className="flex flex-wrap gap-1 max-w-xs">
          {tutors.map((tutor) => (
            <Badge key={tutor.id} variant="secondary" className="text-[11px] font-normal">
              {tutor.full_name}
            </Badge>
          ))}
        </div>
      );
    },
  },
  {
    accessorKey: "attributes.level",
    header: t("schools.table.level"),
    cell: ({ row }) => (
      <Badge variant="outline" className="text-xs">
        {t(`schools.levels.${row.original.attributes.level}`)}
      </Badge>
    ),
  },
  {
    accessorKey: "attributes.status",
    header: t("schools.table.status"),
    cell: ({ row }) => (
      <Badge variant={STATUS_VARIANTS[row.original.attributes.status] ?? "outline"} className="text-xs">
        {t(`schools.status.${row.original.attributes.status}`)}
      </Badge>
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
