'use client';

import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ExportEntityConfig, ExportFilters, DateRangeFilter } from '@/types/export';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { z } from 'zod';
import { useState, useEffect } from 'react';

const dateRangeSchema = z.object({
  startDate: z.string().optional(),
  endDate: z.string().optional(),
}).refine((data) => {
  if (data.startDate && data.endDate) {
    return new Date(data.startDate) <= new Date(data.endDate);
  }
  return true;
}, {
  message: "La fecha 'Desde' debe ser anterior o igual a 'Hasta'",
  path: ["endDate"],
});

interface DynamicExportFiltersProps {
  config: ExportEntityConfig;
  filters: ExportFilters;
  onFilterChange: (key: string, value: any) => void;
  dateRange: DateRangeFilter;
  onDateRangeChange: (dateRange: DateRangeFilter) => void;
  filterOptions: Record<string, any>;
}

export function DynamicExportFilters({
  config,
  filters,
  onFilterChange,
  dateRange,
  onDateRangeChange,
  filterOptions
}: DynamicExportFiltersProps) {
  const [errors, setErrors] = useState<{ endDate?: string }>({});

  useEffect(() => {
    const result = dateRangeSchema.safeParse(dateRange);
    if (!result.success) {
      const fieldErrors = result.error.flatten().fieldErrors;
      setErrors({ endDate: fieldErrors.endDate?.[0] });
    } else {
      setErrors({});
    }
  }, [dateRange]);

  if (!config.filterableFields && !config.dateFields) return null;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Filtros</CardTitle>
      </CardHeader>
      <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Filtros de fecha */}
        {config.dateFields && config.dateFields.length > 0 && (
          <>
            <div className="space-y-2">
              <Label>Campo de fecha</Label>
              <Select
                value={dateRange.dateField || config.dateFields[0].key}
                onValueChange={(v) => onDateRangeChange({ ...dateRange, dateField: v })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {config.dateFields.map((field) => (
                    <SelectItem key={field.key} value={field.key}>
                      {field.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Desde</Label>
              <Input
                type="date"

                value={dateRange.startDate || ''}
                onChange={(e) => onDateRangeChange({ ...dateRange, startDate: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>Hasta</Label>
              <Input
                type="date"
                className={errors.endDate ? "border-destructive outline-red-100" : ""}
                value={dateRange.endDate || ''}
                onChange={(e) => onDateRangeChange({ ...dateRange, endDate: e.target.value })}
              />
              {errors.endDate && (
                <p className="text-xs text-destructive">{errors.endDate}</p>
              )}
            </div>
          </>
        )}

        {/* Filtros dinámicos */}
        {config.filterableFields?.map((field) => (
          <div key={field.key} className="space-y-2">
            <Label>{field.label}</Label>
            {field.type === 'search' ? (
              <Input
                placeholder={`Buscar por ${field.label.toLowerCase()}...`}
                value={filters[field.key] || ''}
                onChange={(e) => onFilterChange(field.key, e.target.value)}
              />
            ) : field.type === 'select' ? (
              <Select
                value={filters[field.key] || 'all'}
                onValueChange={(v) => onFilterChange(field.key, v === 'all' ? undefined : v)}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Todos" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos</SelectItem>
                  {(field.options || filterOptions[field.key] || []).map((opt: any) => (
                    <SelectItem key={opt.value || opt} value={opt.value || opt}>
                      {opt.label || opt}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            ) : field.type === 'boolean' ? (
              <Select
                value={filters[field.key] === undefined ? 'all' : String(filters[field.key])}
                onValueChange={(v) => onFilterChange(field.key, v === 'all' ? undefined : v === 'true')}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Todos" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos</SelectItem>
                  <SelectItem value="true">Sí</SelectItem>
                  <SelectItem value="false">No</SelectItem>
                </SelectContent>
              </Select>
            ) : null}
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
