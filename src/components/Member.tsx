'use client'

import { Check, ChevronsUpDown, Loader2, XIcon } from "lucide-react"
import { FormControl } from "@/components/ui/form"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { useInfiniteMembers, useMember } from "@/modules/members/hooks/useMembersQueries"
import { MemberResource } from "@/modules/members/types/members"
import { useEffect, useId, useMemo, useRef, useState } from "react"
import type { ControllerRenderProps, FieldValues } from "react-hook-form"

interface BaseMemberComboboxFieldProps {
  placeholder?: string
  emptyMessage?: string
  enabledClearButton?: boolean
  onChange?: (value: number | undefined) => void
  className?: string
  filterPastor?: boolean
  filterChurchId?: string | number
  disabled?: boolean
}

interface FormFieldProps extends BaseMemberComboboxFieldProps {
  type: 'formField'
  field: ControllerRenderProps<FieldValues, string>
}

interface OpenFieldProps extends BaseMemberComboboxFieldProps {
  type: 'openField'
  field?: ControllerRenderProps<FieldValues, string>
  value?: number | null
}

type MemberComboboxFieldProps = FormFieldProps | OpenFieldProps

export default function MemberComboboxField(props: MemberComboboxFieldProps) {
  const {
    type, field, onChange,
    placeholder = 'Seleccionar miembro',
    emptyMessage = 'No hay miembros',
    enabledClearButton, className, filterPastor, filterChurchId, disabled,
  } = props
  const propsValue = type === 'openField' ? props.value : undefined

  const [open, setOpen] = useState(false)
  const [internalValue, setInternalValue] = useState<number | undefined>(undefined)
  const [selectedLabel, setSelectedLabel] = useState<string | undefined>(undefined)
  const [searchValue, setSearchValue] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const bottomRef = useRef<HTMLDivElement>(null)
  const comboboxId = useId()

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(searchValue), 300)
    return () => clearTimeout(timer)
  }, [searchValue])

  const value: number | undefined = type === 'openField'
    ? (propsValue !== undefined && propsValue !== null ? propsValue : internalValue)
    : field?.value

  const { data: initialMember } = useMember(value ?? '', {
    enabled: !!value && !selectedLabel,
  })

  useEffect(() => {
    if (initialMember?.data.attributes.full_name && !selectedLabel) {
      setSelectedLabel(initialMember.data.attributes.full_name)
    }
  }, [initialMember])

  const activeQuery = useInfiniteMembers(
    {
      search: debouncedSearch || undefined,
      perPage: 15,
      is_visitor: false,
      status: 'active',
      ...(filterPastor ? { is_pastor: true } : {}),
      ...(filterChurchId ? { church_id: Number(filterChurchId) } : {}),
    },
    { enabled: open }
  )

  const members = useMemo(() => {
    return activeQuery.data?.pages.flatMap((p) => p.data) ?? []
  }, [activeQuery.data])

  useEffect(() => {
    const el = bottomRef.current
    if (!el) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && activeQuery.hasNextPage && !activeQuery.isFetchingNextPage) {
          activeQuery.fetchNextPage()
        }
      },
      { threshold: 0.1 }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [activeQuery.hasNextPage, activeQuery.isFetchingNextPage, activeQuery.fetchNextPage])

  const selectedName = selectedLabel ?? members.find((m: MemberResource) => Number(m.id) === value)?.attributes.full_name

  const handleSelect = (memberId: number, memberName: string) => {
    if (type === 'openField' && propsValue === undefined) {
      setInternalValue(memberId)
    }
    setSelectedLabel(memberName)
    if (type === 'formField') field.onChange(memberId)
    onChange?.(memberId)
    setOpen(false)
  }

  const handleClear = () => {
    if (type === 'openField' && propsValue === undefined) {
      setInternalValue(undefined)
    }
    setSelectedLabel(undefined)
    if (type === 'formField') field.onChange(undefined)
    onChange?.(undefined)
  }

  const triggerButton = (
    <Button
      variant="outline"
      role="combobox"
      aria-expanded={open}
      aria-controls={comboboxId}
      disabled={disabled}
      type="button"
      className={cn("w-full justify-between", !value && "text-muted-foreground", className)}
    >
      <span className="truncate">{value ? selectedName : placeholder}</span>
      <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
    </Button>
  )

  return (
    <>
      <Popover open={open} onOpenChange={(o) => { setOpen(o); if (!o) setSearchValue('') }}>
        <PopoverTrigger asChild>
          {type === 'formField' ? <FormControl>{triggerButton}</FormControl> : triggerButton}
        </PopoverTrigger>
        <PopoverContent id={comboboxId} className="p-0 w-[--radix-popover-trigger-width]" align="start">
          <Command shouldFilter={false}>
            <CommandInput
              placeholder="Buscar miembro..."
              className="h-9"
              value={searchValue}
              onValueChange={setSearchValue}
            />
            <CommandList onWheel={(e) => e.stopPropagation()}>
              {activeQuery.isLoading ? (
                <div className="flex items-center justify-center py-6">
                  <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                </div>
              ) : (
                <>
                  <CommandEmpty>{emptyMessage}</CommandEmpty>
                  <CommandGroup>
                    {members.map((member: MemberResource) => (
                      <CommandItem
                        value={member.id}
                        key={member.id}
                        onSelect={() => handleSelect(Number(member.id), member.attributes.full_name)}
                      >
                        <span
                          className="w-3 h-3 rounded-full shrink-0"
                          style={{ backgroundColor: member.attributes.color }}
                        />
                        <div className="flex flex-col">
                          <span className="truncate">{member.attributes.full_name}</span>
                          {member.attributes.document_number && (
                            <span className="text-xs text-muted-foreground">ID: {member.attributes.document_number}</span>
                          )}
                        </div>
                        <Check
                          className={cn(
                            "ml-auto shrink-0",
                            Number(member.id) === value ? "opacity-100" : "opacity-0"
                          )}
                        />
                      </CommandItem>
                    ))}
                    <div ref={bottomRef} className="py-1">
                      {activeQuery.isFetchingNextPage && (
                        <div className="flex justify-center py-2">
                          <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                        </div>
                      )}
                    </div>
                  </CommandGroup>
                </>
              )}
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
      {enabledClearButton && value && (
        <Button
          variant="outline"
          className="border-none px-1"
          title="Limpiar"
          type="button"
          onClick={handleClear}
        >
          <XIcon size={16} />
        </Button>
      )}
    </>
  )
}
