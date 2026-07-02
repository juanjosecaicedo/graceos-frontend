"use client";

import type { FieldValues, Path, UseFormReturn } from "react-hook-form";
import { useEffect, useId, useRef, useState } from "react";
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { CheckIcon, ChevronsUpDownIcon, XIcon } from "lucide-react";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList
} from '@/components/ui/command'
import { toast } from "@/hooks/use-toast";
import { apiClient } from "@/lib/api-client";
import { Badge } from "@/components/ui/badge";
import { usePermissions } from "@/components/auth/permission-guard";
import { PERMISSIONS } from "@/lib/permissions"
import UnauthorizedAlert from "@/components/unauthorized-alert";
import { useTranslation } from "@/context/i18n-context";

interface FieldProps<T extends FieldValues> {
  form: UseFormReturn<T>;
  name: Path<T>;
  label: string;
  placeholder?: string;
  emptyMessage?: string;
  defaultValue?: number[]
  maxShownItems?: number
  // RENOMBRADO: 'onSelect' a 'onSelectAction' para evitar el error TS71007
  onSelectAction?: (value: number[]) => void;
}

interface Church {
  id: string;
  type: string;
  attributes: {
    name: string;
    address: string;
    email: string | null;
    district_id: number;
  }
}

export default function ChurchMultiSelect<T extends FieldValues>(
  {
    form,
    name,
    label,
    placeholder,
    emptyMessage,
    defaultValue = [],
    maxShownItems = 3,
    // RENOMBRADO: 'onSelect' a 'onSelectAction'
    onSelectAction = () => { }
  }: FieldProps<T>) {

  const { t } = useTranslation();
  const resolvedPlaceholder = placeholder ?? t("forms.church_multi_select.placeholder")
  const resolvedEmptyMessage = emptyMessage ?? t("forms.church_multi_select.empty_message")

  const { hasPermission } = usePermissions()
  const cantAssignChurches = hasPermission(PERMISSIONS.USERS.ASSIGN_CHURCHES)

  const [churches, setChurches] = useState<Church[]>([]);
  const [open, setOpen] = useState(false);
  const id = useId()
  const popoverId = useId()
  const [expanded, setExpanded] = useState(false)
  const [selectedValues, setSelectedValues] = useState<number[]>(defaultValue)
  const firstFetch = useRef(true);

  const fetchChurches = async () => {
    try {
      const response = await apiClient.fields.churches() as { data?: Church[] };
      setChurches(response.data || []);
    } catch (e) {
      toast({
        title: t("common.error"),
        description: e instanceof Error ? e.message : t("forms.church_multi_select.error_loading"),
        variant: "destructive",
      });
    }
  };

  useEffect(() => {
    if (firstFetch.current) {
      fetchChurches();
      firstFetch.current = false;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // USO DEL NUEVO NOMBRE DEL PROP
  useEffect(() => {
    if (onSelectAction) onSelectAction(selectedValues)
    // @ts-expect-error selectedValues (number[]) doesn't statically match the generic field path's value type
    form.setValue(name, selectedValues)

  }, [selectedValues, onSelectAction, form, name]); // Añadido 'onSelectAction' a las dependencias por buenas prácticas

  if (!cantAssignChurches) {
    return (
      <UnauthorizedAlert
        requiredPermissions={[PERMISSIONS.USERS.ASSIGN_CHURCHES]}
        description={t("forms.church_multi_select.no_permission")} />
    )
  }

  const toggleSelection = (value: number) => {
    setSelectedValues(prev => (prev.includes(value) ? prev.filter(v => v !== value) : [...prev, value]))
  }

  const removeSelection = (value: number) => {
    setSelectedValues(prev => prev.filter(v => v !== value))
  }

  const visibleItems = expanded ? selectedValues : selectedValues.slice(0, maxShownItems)
  const hiddenCount = selectedValues.length - visibleItems.length

  return (
    <FormField
      control={form.control}
      name={name}
      render={() => (
        <FormItem className="flex flex-col">
          <FormLabel>{label}</FormLabel>
          <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
              <FormControl>
                <Button
                  id={id}
                  variant='outline'
                  role='combobox'
                  aria-expanded={open}
                  aria-controls={popoverId}
                  className='h-auto min-h-8 w-full justify-between hover:bg-transparent'
                >
                  <div className='flex flex-wrap items-center gap-1 pr-2.5'>
                    {selectedValues.length > 0 ? (
                      <>
                        {visibleItems.map(val => {
                          const church = churches.find(c => c.id === String(val))

                          return church ? (
                            <Badge key={val} variant='outline'>
                              {church.attributes.name}
                              <Button
                                variant='ghost'
                                size='icon'
                                className='size-4'
                                onClick={e => {
                                  e.stopPropagation()
                                  removeSelection(val)
                                }}
                                asChild
                              >
                                <span>
                                  <XIcon className='size-3' />
                                </span>
                              </Button>
                            </Badge>
                          ) : null
                        })}
                        {hiddenCount > 0 || expanded ? (
                          <Badge
                            variant='outline'
                            onClick={e => {
                              e.stopPropagation()
                              setExpanded(prev => !prev)
                            }}
                          >
                            {expanded ? t("forms.church_multi_select.show_less") : t("forms.church_multi_select.more_items", { count: hiddenCount })}
                          </Badge>
                        ) : null}
                      </>
                    ) : (
                      <span className='text-muted-foreground'>{resolvedPlaceholder}</span>
                    )}
                  </div>
                  <ChevronsUpDownIcon size={16} className='text-muted-foreground/80 shrink-0' aria-hidden='true' />
                </Button>
              </FormControl>
            </PopoverTrigger>
            <PopoverContent id={popoverId} className='w-[--radix-popper-anchor-width] p-0'>
              <Command>
                <CommandInput placeholder={resolvedPlaceholder} />
                <CommandList>
                  <CommandEmpty>{resolvedEmptyMessage}</CommandEmpty>
                  <CommandGroup>
                    {churches.map(item => (
                      <CommandItem
                        key={item.id}
                        value={item.id}
                        onSelect={() => toggleSelection(Number(item.id))}
                      >
                        <span className='truncate'>{item.attributes.name}</span>
                        {selectedValues.includes(Number(item.id)) && <CheckIcon size={16} className='ml-auto' />}
                      </CommandItem>
                    ))}
                  </CommandGroup>
                </CommandList>
              </Command>
            </PopoverContent>
          </Popover>
          <FormMessage />
        </FormItem>
      )}
    />
  );
}