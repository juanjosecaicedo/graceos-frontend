'use client';

import { useMemo, useState } from 'react';
import { CheckIcon, ChevronsUpDownIcon, FolderIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList
} from '@/components/ui/command';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';
import { useFolderTree } from '../hooks/useFolderQueries';
import { useTranslation } from '@/context/i18n-context';

interface FolderSelectorProps {
  value?: string;
  onValueChange?: (value: string) => void;
  placeholder?: string;
  className?: string;
  excludeFolderId?: number;
}

export function FolderSelector(
  {
    value,
    onValueChange,
    placeholder,
    className,
    excludeFolderId
  }: FolderSelectorProps) {
  const [open, setOpen] = useState(false);
  const { t } = useTranslation();
  const { data: folderData, isLoading } = useFolderTree();

  const displayPlaceholder = placeholder || t("storage_manager.select_folder");

  const folders = useMemo(() => {
    if (!folderData) return [];
    return folderData.data;
  }, [folderData]);

  const filteredFolders = folders?.filter(folder => {
    if (excludeFolderId && parseInt(folder.value) === excludeFolderId) {
      return false;
    }
    return true;
  }) || [];

  const selectedFolder = filteredFolders.find(folder => folder.value === value);

  const getIndentation = (level: number) => {
    return '─'.repeat(level * 2);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant='outline'
          role='combobox'
          aria-expanded={open}
          className={cn('w-full justify-between', className)}
          disabled={isLoading}
        >
          <div className="flex items-center gap-2 truncate">
            {selectedFolder ? (
              <>
                <FolderIcon className="size-4 shrink-0 text-primary" />
                <span className="truncate">{selectedFolder.label}</span>
              </>
            ) : (
              <span className="text-muted-foreground">{displayPlaceholder}</span>
            )}
          </div>
          <ChevronsUpDownIcon className='size-4 opacity-50 shrink-0' />
        </Button>
      </PopoverTrigger>
      <PopoverContent className='w-full min-w-[240px] p-0' align="start">
        <Command>
          <CommandInput placeholder={t("storage_manager.search_folder")} className='h-9' />
          <CommandList>
            <CommandEmpty>
              {isLoading ? t("storage_manager.loading_folders") : t("storage_manager.no_folders_found")}
            </CommandEmpty>
            <CommandGroup>
              <CommandItem
                value="root"
                onSelect={() => {
                  onValueChange?.('');
                  setOpen(false);
                }}
                className="cursor-pointer"
              >
                <FolderIcon className="mr-2 size-4 text-muted-foreground" />
                <span className="font-medium">{t("storage_manager.root_folder")}</span>
                <CheckIcon
                  className={cn(
                    'ml-auto size-4',
                    !value ? 'opacity-100' : 'opacity-0'
                  )}
                />
              </CommandItem>

              {filteredFolders.map(folder => (
                <CommandItem
                  key={folder.value}
                  value={folder.value}
                  onSelect={(currentValue) => {
                    onValueChange?.(currentValue === value ? '' : currentValue);
                    setOpen(false);
                  }}
                  className="cursor-pointer"
                >
                  <FolderIcon className="mr-2 size-4 shrink-0 text-primary/80" />
                  <span className="flex items-center gap-1 truncate">
                    {folder.level > 0 && (
                      <span className="text-muted-foreground font-mono text-xs">
                        {getIndentation(folder.level)}
                      </span>
                    )}
                    <span className={cn(folder.level > 0 && "ml-1")}>
                      {folder.label}
                    </span>
                  </span>
                  <CheckIcon
                    className={cn(
                      'ml-auto size-4 shrink-0',
                      value === folder.value ? 'opacity-100' : 'opacity-0'
                    )}
                  />
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}