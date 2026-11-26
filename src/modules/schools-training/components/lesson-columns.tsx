import type { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import { CourseLessonResource } from "@/modules/schools-training/types";

export const getLessonColumns = (
  t: (key: string, params?: Record<string, string | number>) => string,
): ColumnDef<CourseLessonResource>[] => [
  {
    accessorKey: 'attributes.order',
    header: '#',
    cell: ({ row }) => (
      <span className="font-mono text-sm">{row.original.attributes.order}</span>
    ),
  },
  {
    accessorKey: 'attributes.name',
    header: t('schools.lessons.name'),
    cell: ({ row }) => row.original.attributes.name,
  },
  {
    accessorKey: 'attributes.course_id',
    header: t('schools.lessons.course_id'),
    cell: ({ row }) => row.original.attributes.course_id,
  },
  {
    accessorKey: 'attributes.duration_minutes',
    header: t('schools.lessons.duration'),
    cell: ({ row }) => (
      <span className="text-sm">{row.original.attributes.duration_minutes} {t('schools.lessons.minutes')}</span>
    ),
  },
  {
    accessorKey: 'attributes.is_published',
    header: t('schools.lessons.published'),
    cell: ({ row }) => (
      <Badge variant={row.original.attributes.is_published ? 'default' : 'secondary'}>
        {row.original.attributes.is_published ? t('common.yes') : t('common.no')}
      </Badge>
    ),
  },
  {
    accessorKey: 'attributes.video_url',
    header: t('schools.lessons.video'),
    cell: ({ row }) => {
      const url = row.original.attributes.video_file?.url || row.original.attributes.video_url;
      const views = row.original.attributes.video_views_total ?? 0;
      if (!url) return <span className="text-gray-400 text-sm">—</span>;
      return (
        <div className="flex items-center gap-2">
          <a href={url} target="_blank" rel="noopener noreferrer" className="text-blue-500 text-sm underline truncate max-w-xs block">
            {t('schools.lessons.watch_video')}
          </a>
          <Badge variant="outline" className="text-[11px]">{views} {t('schools.lessons.views_short')}</Badge>
        </div>
      );
    },
  },
  {
    id: 'resources',
    header: t('schools.lessons.resources_label'),
    cell: ({ row }) => {
      const count = row.original.attributes.resources?.length ?? 0;
      return <span className="text-xs text-muted-foreground">{count}</span>;
    },
  },
  {
    id: 'metadata',
    header: t('schools.table.metadata'),
    cell: ({ row }) => {
      const { created_at, updated_at } = row.original.attributes;
      return (
        <div className="text-xs text-gray-500">
          <div>{t('schools.table.created_at')}: {created_at}</div>
          <div>{t('schools.table.updated_at')}: {updated_at}</div>
        </div>
      );
    },
  },
];

export const lessonColumns = getLessonColumns((key) => key);
