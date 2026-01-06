'use client';

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ExportableEntity } from '@/lib/exportFactory';

interface ExportEntitySelectorProps {
  value: ExportableEntity | '';
  onValueChange: (value: ExportableEntity) => void;
  entities: { key: ExportableEntity; label: string }[];
  disabled?: boolean;
}

export function ExportEntitySelector({
  value,
  onValueChange,
  entities,
  disabled
}: ExportEntitySelectorProps) {
  return (
    <div className="space-y-2">
      <label className="text-sm font-medium">Entidad a exportar</label>
      <Select
        value={value}
        onValueChange={(v) => onValueChange(v as ExportableEntity)}
        disabled={disabled}
      >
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
  );
}
