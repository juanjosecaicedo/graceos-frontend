'use client'

import { Check, ChevronsUpDown, XIcon } from "lucide-react";
import { FormControl } from "@/components/ui/form";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useChurchesFromField, usePublicChurches } from "@/modules/churches/hooks/useChurchesQueries";
import { useId, useMemo, useState } from "react";

// Base properties shared by both types
interface BaseChruchComboboxFieldProps {
  placeholder: string
  emptyMessage: string
  name: string
  inChurch?: boolean
  enabledClearButton?: boolean
  onChange?: (value: number) => void
  className?: string
  isPublic?: boolean
}

// When type is 'formField', field and form are required
interface FormFieldProps extends BaseChruchComboboxFieldProps {
  type: 'formField'
  field: any
}

// When type is 'openField', field and form are optional
interface OpenFieldProps extends BaseChruchComboboxFieldProps {
  type: 'openField'
  field?: any
  value?: number | null
}

// Union type that discriminates based on 'type'
type ChruchComboboxFieldProps = FormFieldProps | OpenFieldProps


export default function ChruchComboboxField(props: ChruchComboboxFieldProps) {
  const { type, field, onChange, placeholder, emptyMessage = 'No hay iglesias', inChurch, name, enabledClearButton, className, isPublic } = props
  const messageEmptyProp = emptyMessage
  const [messageEmpty, setMessageEmpty] = useState(messageEmptyProp)
  const propsValue = type === 'openField' ? props.value : undefined

  const churchesFromField = useChurchesFromField({ enabled: !isPublic })
  const publicChurches = usePublicChurches({ enabled: isPublic })

  const dataChurches = isPublic ? publicChurches.data : churchesFromField.data
  const churches = useMemo(() => {
    if (dataChurches?.data.length === 1 && inChurch) {
      setMessageEmpty("No hay otras iglesias")
      return []
    }
    return dataChurches?.data || []
  }, [dataChurches])

  const comboboxId = useId()
  const [open, setOpen] = useState(false)
  const [internalValue, setInternalValue] = useState<number | undefined>(undefined)
  const value = type === 'openField' ? (propsValue !== undefined ? propsValue : internalValue) : field.value

  return (
    <>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          {type === 'formField' ? (
            <FormControl>
              <Button
                variant="outline"
                role="combobox"
                aria-expanded={open}
                aria-controls={comboboxId}
                className={cn(
                  "justify-between",
                  !field.value && "text-muted-foreground",
                  className
                )}
              >
                {field.value
                  ? churches.find(
                    (church) => church.id === field.value
                  )?.name
                  : placeholder}
                <ChevronsUpDown className="opacity-50" />
              </Button>
            </FormControl>
          ) : (
            <Button
              variant="outline"
              role="combobox"
              aria-expanded={open}
              aria-controls={comboboxId}
              className={cn(
                "justify-between",
                !value && "text-muted-foreground",
                className
              )}
            >
              {value
                ? churches.find(
                  (church) => church.id === (value as number)
                )?.name
                : placeholder}
              <ChevronsUpDown className="opacity-50" />
            </Button>
          )}
        </PopoverTrigger>
        <PopoverContent id={comboboxId} className="p-0">
          <Command>
            <CommandInput
              placeholder={placeholder}
              className="h-9"
            />
            <CommandList>
              <CommandEmpty>{messageEmpty}</CommandEmpty>
              <CommandGroup>
                {churches.map((church) => (
                  <CommandItem
                    value={church.name}
                    key={church.id}
                    onSelect={() => {
                      if (type === 'openField' && propsValue === undefined) {
                        setInternalValue(church.id)
                      }
                      onChange?.(church.id)
                    }}
                  >
                    <span className="w-3 h-3 rounded-full" style={{
                      backgroundColor: church.color
                    }}></span>
                    {church.name}

                    <Check
                      className={cn(
                        "ml-auto",
                        church.id === value
                          ? "opacity-100"
                          : "opacity-0"
                      )}
                    />
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
      {enabledClearButton && value && (
        <Button
          variant="outline"
          className="border-none px-1"
          title="Limpiar"
          onClick={() => {
            if (type === 'openField' && propsValue === undefined) {
              setInternalValue(undefined)
            }
            // @ts-ignore
            onChange?.(undefined)
          }}
        >
          <XIcon size={16} />
        </Button>
      )}
    </>
  )
}