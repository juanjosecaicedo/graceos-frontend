'use client';

import { useMemo } from 'react';
import { DataTable } from '@/components/data-table/data-table';
import { ColumnDef } from '@tanstack/react-table';
import { ExportEntityConfig } from '@/types/export';

interface ExportPreviewTableProps {
  config: ExportEntityConfig;
  data: any[];
  total: number;
  page: number;
  pageSize: number;
  loading: boolean;
  onPageChange: (page: number) => void;
  onPageSizeChange: (pageSize: number) => void;
}

export function ExportPreviewTable({
  config,
  data,
  total,
  page,
  pageSize,
  loading,
  onPageChange,
  onPageSizeChange
}: ExportPreviewTableProps) {
  const columns = useMemo<ColumnDef<any>[]>(() => {
    return config.fields.map((field) => ({
      accessorKey: field.key,
      header: field.label,
      cell: ({ row }) => {
        const value = row.getValue(field.key);
        if (field.type === 'boolean') {
          return value ? 'Sí' : 'No';
        }
        if (value === null || value === undefined || value === '') {
          return '-';
        }
        
        // Formateo básico para previsualización
        if (field.type === 'date') {
          try {
            return new Date(value as string | number | Date).toLocaleDateString('es-CO');
          } catch (e) {
            return String(value);
          }
        }
        
        if (field.key === 'salary' || field.key === 'acquisitionValue') {
          try {
            return `$${parseFloat(String(value)).toLocaleString('es-CO')}`;
          } catch (e) {
            return String(value);
          }
        }
        
        return String(value);
      }
    }));
  }, [config.fields]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-medium">Previsualización (Total: {total} registros)</h3>
      </div>
      <DataTable
        columns={columns}
        data={data}
        loading={loading}
        pagination={{
          page,
          pageSize,
          total,
          onPageChange,
          onPageSizeChange
        }}
        enableSearch={false}
        emptyMessage="No hay datos para mostrar con los filtros seleccionados."
      />
    </div>
  );
}
