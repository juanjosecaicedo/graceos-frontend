'use client'

import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import type { LaravelEntitySchema } from '@/types/export'

const FILTER_LABELS: Record<string, string> = {
  status: 'Estado',
  church_id: 'ID Iglesia',
  gender: 'Género',
  marital_status: 'Estado civil',
  spiritual_level: 'Nivel espiritual',
  baptized: 'Bautizado',
  is_pastor: 'Es pastor',
  department: 'Departamento',
  position: 'Cargo',
  employee_code: 'Código de empleado',
  search: 'Buscar',
  type: 'Tipo',
  campaign_id: 'ID Campaña',
  member_id: 'ID Miembro',
  date_from: 'Fecha desde',
  date_to: 'Fecha hasta',
  category_id: 'ID Categoría',
  service_id: 'ID Servicio',
  event_id: 'ID Evento',
  district_id: 'ID Distrito',
  parent_id: 'ID Iglesia madre',
  city: 'Ciudad',
  state: 'Departamento',
}

function getLabel(key: string): string {
  return (
    FILTER_LABELS[key] ||
    key.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
  )
}

function isDateFilter(key: string): boolean {
  return key.endsWith('_from') || key.endsWith('_to')
}

function isSearchFilter(key: string): boolean {
  return key === 'search'
}

interface DynamicExportFiltersProps {
  schema: LaravelEntitySchema
  filters: Record<string, string>
  onFilterChange: (key: string, value: string) => void
}

export function DynamicExportFilters({
  schema,
  filters,
  onFilterChange,
}: DynamicExportFiltersProps) {
  if (!schema.filters || schema.filters.length === 0) return null

  const dateFromKeys = schema.filters.filter((k) => k.endsWith('_from'))
  const dateToKeys = schema.filters.filter((k) => k.endsWith('_to'))
  const otherFilters = schema.filters.filter(
    (k) => !isDateFilter(k)
  )

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Filtros</CardTitle>
      </CardHeader>
      <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Date range filters */}
        {dateFromKeys.map((fromKey) => {
          const base = fromKey.replace(/_from$/, '')
          const toKey = dateToKeys.find((k) => k === `${base}_to`) || `${base}_to`
          return (
            <>
              <div key={fromKey} className="space-y-2">
                <Label>{getLabel(fromKey)}</Label>
                <Input
                  type="date"
                  value={filters[fromKey] || ''}
                  onChange={(e) => onFilterChange(fromKey, e.target.value)}
                />
              </div>
              {schema.filters.includes(toKey) && (
                <div key={toKey} className="space-y-2">
                  <Label>{getLabel(toKey)}</Label>
                  <Input
                    type="date"
                    value={filters[toKey] || ''}
                    onChange={(e) => onFilterChange(toKey, e.target.value)}
                  />
                </div>
              )}
            </>
          )
        })}

        {/* Other filters */}
        {otherFilters.map((key) => (
          <div key={key} className="space-y-2">
            <Label>{getLabel(key)}</Label>
            <Input
              placeholder={
                isSearchFilter(key) ? 'Buscar...' : `Filtrar por ${getLabel(key).toLowerCase()}...`
              }
              value={filters[key] || ''}
              onChange={(e) => onFilterChange(key, e.target.value)}
            />
          </div>
        ))}
      </CardContent>
    </Card>
  )
}
