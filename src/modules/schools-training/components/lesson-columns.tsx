import type { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import { CourseLessonResource } from "@/modules/schools-training/types";

export const lessonColumns: ColumnDef<CourseLessonResource>[] = [
  {
    accessorKey: 'attributes.order',
    header: '#',
    cell: ({ row }) => (
      <span className="font-mono text-sm">{row.original.attributes.order}</span>
    ),
  },
  {
    accessorKey: 'attributes.name',
    header: 'Nombre de la Lección',
    cell: ({ row }) => row.original.attributes.name,
  },
  {
    accessorKey: 'attributes.course_id',
    header: 'ID Curso',
    cell: ({ row }) => row.original.attributes.course_id,
  },
  {
    accessorKey: 'attributes.duration_minutes',
    header: 'Duración (min)',
    cell: ({ row }) => (
      <span className="text-sm">{row.original.attributes.duration_minutes} min</span>
    ),
  },
  {
    accessorKey: 'attributes.is_published',
    header: 'Publicada',
    cell: ({ row }) => (
      <Badge variant={row.original.attributes.is_published ? 'default' : 'secondary'}>
        {row.original.attributes.is_published ? 'Sí' : 'No'}
      </Badge>
    ),
  },
  {
    accessorKey: 'attributes.video_url',
    header: 'Video',
    cell: ({ row }) => {
      const url = row.original.attributes.video_url;
      if (!url) return <span className="text-gray-400 text-sm">—</span>;
      return (
        <a href={url} target="_blank" rel="noopener noreferrer" className="text-blue-500 text-sm underline truncate max-w-xs block">
          Ver video
        </a>
      );
    },
  },
  {
    id: 'metadata',
    header: 'Metadatos',
    cell: ({ row }) => {
      const { created_at, updated_at } = row.original.attributes;
      return (
        <div className="text-xs text-gray-500">
          <div>Creado: {created_at}</div>
          <div>Actualizado: {updated_at}</div>
        </div>
      );
    },
  },
];
