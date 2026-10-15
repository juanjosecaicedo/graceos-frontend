'use client'

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

interface ExportEntitySelectorProps {
  value: string
  onValueChange: (value: string) => void
  entities: { key: string; label: string }[]
  disabled?: boolean
}

export function ExportEntitySelector({
  value,
  onValueChange,
  entities,
  disabled,
}: ExportEntitySelectorProps) {
  return (
    <div className="space-y-2">
      <label className="text-sm font-medium">Entidad a exportar</label>
      <Select value={value} onValueChange={onValueChange} disabled={disabled}>
        <SelectTrigger className="w-full md:w-[300px]">
          <SelectValue placeholder="Selecciona una entidad" />
        </SelectTrigger>
        <SelectContent>
          {entities.map((entity) => (
            <SelectItem key={entity.key} value={entity.key}>
              {entity.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}
