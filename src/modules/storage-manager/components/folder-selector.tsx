'use client';

import {useMemo, useState} from 'react';
import {CheckIcon, ChevronsUpDownIcon, FolderIcon} from 'lucide-react';
import {Button} from '@/components/ui/button';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList
} from '@/components/ui/command';
import {Popover, PopoverContent, PopoverTrigger} from '@/components/ui/popover';
import {cn} from '@/lib/utils';
import {useFolderTree} from '../hooks/useFolderQueries';

interface FolderSelectorProps {
  value?: string;
  onValueChange?: (value: string) => void;
  placeholder?: string;
  className?: string;
  excludeFolderId?: number; // Para excluir una carpeta (útil al mover)
}

export function FolderSelector(
  {
    value,
    onValueChange,
    placeholder = 'Seleccionar carpeta...',
    className,
    excludeFolderId
  }: FolderSelectorProps) {
  const [open, setOpen] = useState(false);
  const {data: folderData, isLoading} = useFolderTree();

  const folders = useMemo(() => {
    if (!folderData) return [];
    return folderData.data
  }, [folderData])

  const filteredFolders = folders?.filter(folder => {
    if (excludeFolderId && parseInt(folder.value) === excludeFolderId) {
      return false;
    }
    return true;
  }) || [];

  const selectedFolder = filteredFolders.find(folder => folder.value === value);

  // Función para generar la indentación visual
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
                <FolderIcon className="h-4 w-4 flex-shrink-0"/>
                <span className="truncate">{selectedFolder.label}</span>
              </>
            ) : (
              <span className="text-muted-foreground">{placeholder}</span>
            )}
          </div>
          <ChevronsUpDownIcon className='h-4 w-4 opacity-50 flex-shrink-0'/>
        </Button>
      </PopoverTrigger>
      <PopoverContent className='w-full p-0' align="start">
        <Command>
          <CommandInput placeholder='Buscar carpeta...' className='h-9'/>
          <CommandList>
            <CommandEmpty>
              {isLoading ? 'Cargando...' : 'No se encontraron carpetas.'}
            </CommandEmpty>
            <CommandGroup>
              {/* Opción para raíz */}
              <CommandItem
                value="root"
                onSelect={() => {
                  onValueChange?.('');
                  setOpen(false);
                }}
                className="cursor-pointer"
              >
                <FolderIcon className="mr-2 h-4 w-4"/>
                <span className="font-medium">Raíz (Sin carpeta)</span>
                <CheckIcon
                  className={cn(
                    'ml-auto h-4 w-4',
                    !value ? 'opacity-100' : 'opacity-0'
                  )}
                />
              </CommandItem>

              {/* Carpetas */}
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
                  <FolderIcon className="mr-2 h-4 w-4 flex-shrink-0"/>
                  <span className="flex items-center gap-1 truncate">
                    {folder.level > 0 && (
                      <span className="text-muted-foreground">
                        {getIndentation(folder.level)}
                      </span>
                    )}
                    <span className={cn(folder.level > 0 && "ml-1")}>
                      {folder.label}
                    </span>
                  </span>
                  <CheckIcon
                    className={cn(
                      'ml-auto h-4 w-4 flex-shrink-0',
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