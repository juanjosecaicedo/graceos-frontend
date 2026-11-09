'use client';

import { useMemo, useState } from 'react';
import { CheckIcon, ChevronsUpDownIcon, FolderIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';
import { useFolderTree } from '../hooks/useFolderQueries';
import { useTranslation } from '@/context/i18n-context';
import { FolderCommandItem } from './folder-command-item';

interface FolderSelectorProps {
  value?: string;
  onValueChange?: (value: string) => void;
  placeholder?: string;
  className?: string;
  excludeFolderId?: number;
}

export function FolderSelector({
  value,
  onValueChange,
  placeholder,
  className,
  excludeFolderId,
}: FolderSelectorProps) {
  const [open, setOpen] = useState(false);
  const { t } = useTranslation();
  const { data: folderData, isLoading } = useFolderTree();

  const folders = useMemo(() => folderData?.data ?? [], [folderData]);
  const filteredFolders = folders.filter((f) => !excludeFolderId || parseInt(f.value) !== excludeFolderId);
  const selectedFolder = filteredFolders.find((f) => f.value === value);

  const handleSelect = (val: string) => {
    onValueChange?.(val);
    setOpen(false);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="outline" role="combobox" aria-expanded={open} className={cn('w-full justify-between', className)} disabled={isLoading}>
          <div className="flex items-center gap-2 truncate">
            {selectedFolder ? (
              <>
                <FolderIcon className="size-4 shrink-0 text-primary" />
                <span className="truncate">{selectedFolder.label}</span>
              </>
            ) : (
              <span className="text-muted-foreground">{placeholder || t("storage_manager.select_folder")}</span>
            )}
          </div>
          <ChevronsUpDownIcon className="size-4 opacity-50 shrink-0" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-full min-w-[240px] p-0" align="start">
        <Command>
          <CommandInput placeholder={t("storage_manager.search_folder")} className="h-9" />
          <CommandList>
            <CommandEmpty>{isLoading ? t("storage_manager.loading_folders") : t("storage_manager.no_folders_found")}</CommandEmpty>
            <CommandGroup>
              <CommandItem value="root" onSelect={() => handleSelect('')} className="cursor-pointer">
                <FolderIcon className="mr-2 size-4 text-muted-foreground" />
                <span className="font-medium">{t("storage_manager.root_folder")}</span>
                <CheckIcon className={cn('ml-auto size-4', !value ? 'opacity-100' : 'opacity-0')} />
              </CommandItem>
              {filteredFolders.map((folder) => (
                <FolderCommandItem
                  key={folder.value}
                  folder={folder}
                  isSelected={value === folder.value}
                  onSelect={(cur) => handleSelect(cur === value ? '' : cur)}
                />
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
