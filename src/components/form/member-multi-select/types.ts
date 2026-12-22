import type {
  Control,
  FieldValues,
  Path,
  UseFormReturn,
} from "react-hook-form";

export interface MemberMultiSelectItem {
  id: number;
  full_name: string;
  color?: string;
  avatar_url?: string | null;
  document_number?: string | null;
}

export interface MemberMultiSelectFieldProps<T extends FieldValues> {
  form?: UseFormReturn<T>;
  control?: Control<T>;
  name: Path<T>;
  label: string;
  placeholder?: string;
  searchPlaceholder?: string;
  emptyMessage?: string;
  defaultValue?: number[];
  initialMembers?: MemberMultiSelectItem[];
  maxShownItems?: number;
  filterPastor?: boolean;
  filterChurchId?: string | number;
  disabled?: boolean;
  onSelectAction?: (value: number[]) => void;
}

