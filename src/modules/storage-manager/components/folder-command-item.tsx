'use client';

import { CheckIcon, FolderIcon } from 'lucide-react';
import { CommandItem } from '@/components/ui/command';
import { cn } from '@/lib/utils';
import type { FolderTreFlat } from '../types/folders';

interface Props {
  folder: FolderTreFlat;
  isSelected: boolean;
  onSelect: (val: string) => void;
}

export function FolderCommandItem({ folder, isSelected, onSelect }: Props) {
  const indentation = '─'.repeat(folder.level * 2);

  return (
    <CommandItem
      value={folder.value}
      onSelect={onSelect}
      className="cursor-pointer"
    >
      <FolderIcon className="mr-2 size-4 shrink-0 text-primary/80" />
      <span className="flex items-center gap-1 truncate">
        {folder.level > 0 && (
          <span className="text-muted-foreground font-mono text-xs">{indentation}</span>
        )}
        <span className={cn(folder.level > 0 && "ml-1")}>{folder.label}</span>
      </span>
      <CheckIcon className={cn('ml-auto size-4 shrink-0', isSelected ? 'opacity-100' : 'opacity-0')} />
    </CommandItem>
  );
}

