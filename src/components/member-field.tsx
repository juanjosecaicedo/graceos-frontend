'use client'

import { Check, ChevronsUpDown, Loader2, XIcon } from "lucide-react"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command"
import { Button } from "@/components/ui/button"
import { cn } from "cn"
import { useInfiniteMembers, useMember } from "@/modules/members/hooks/useMembersQueries"
import { MemberResource } from "@/modules/members/types/members"
import { useEffect, useId, useMemo, useRef, useState } from "react"
import { useTranslation } from "@/context/i18n-context"

interface MemberFieldAdapter {
  value?: unknown
  onChange: (...event: unknown[]) => void
}

interface BaseMemberComboboxFieldProps {
  placeholder?: string
  emptyMessage?: string
  enabledClearButton?: boolean
  onChange?: (value: number | undefined) => void
  className?: string
  filterPastor?: boolean
  filterChurchId?: string | number
  disabled?: boolean
  id?: string
  'aria-invalid'?: boolean
}

interface FormFieldProps extends BaseMemberComboboxFieldProps {
  type: 'formField'
  field: MemberFieldAdapter
}

interface OpenFieldProps extends BaseMemberComboboxFieldProps {
  type: 'openField'
  field?: MemberFieldAdapter
  value?: number | null
}

type MemberComboboxFieldProps = FormFieldProps | OpenFieldProps

export default function MemberComboboxField(props: MemberComboboxFieldProps) {
  const { t } = useTranslation()
  const {
    type, field, onChange,
    placeholder = t('members.filters.search') || 'Select member...',
    emptyMessage = t('members.messages.empty_message') || 'No members found',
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
    : field?.value as number | undefined

  const [prevValue, setPrevValue] = useState<number | undefined>(value)
  if (value !== prevValue) {
    setPrevValue(value)
    if (!value) setSelectedLabel(undefined)
  }

  const { data: initialMember } = useMember(value ?? '', {
    enabled: !!value && !selectedLabel,
  })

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
  }, [activeQuery.hasNextPage, activeQuery.isFetchingNextPage, activeQuery.fetchNextPage, activeQuery])

  const selectedName = selectedLabel
    ?? initialMember?.data.attributes.full_name
    ?? members.find((m: MemberResource) => Number(m.id) === value)?.attributes.full_name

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
      id={props.id}
      aria-invalid={props['aria-invalid']}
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
          {triggerButton}
        </PopoverTrigger>
        <PopoverContent id={comboboxId} className="p-0 w-(--radix-popover-trigger-width)" align="start">
          <Command shouldFilter={false}>
            <CommandInput
              placeholder={t('members.filters.search') || 'Search members...'}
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
          title={t('common.clear') || 'Clear'}
          type="button"
          onClick={handleClear}
        >
          <XIcon size={16} />
        </Button>
      )}
    </>
  )
}
