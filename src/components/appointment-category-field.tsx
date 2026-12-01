'use client'

import { Check, ChevronsUpDown, Loader2, XIcon } from "lucide-react"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command"
import { Button } from "@/components/ui/button"
import { cn } from "cn"
import {
  useInfiniteAppointmentCategories,
  useAppointmentCategories,
} from "@/modules/appointments/hooks/useAppointmentsQueries"
import {
  useInfinitePublicCategories,
  usePublicCategories,
} from "@/modules/appointments/hooks/usePublicAppointments"
import { AppointmentCategoryResource } from "@/modules/appointments/types"
import { useTranslation } from "@/context/i18n-context"
import { useEffect, useId, useMemo, useRef, useState } from "react"

interface AppointmentCategoryFieldAdapter {
  value?: unknown
  onChange: (...event: unknown[]) => void
}

interface BaseAppointmentCategoryComboboxFieldProps {
  placeholder?: string
  searchPlaceholder?: string
  emptyMessage?: string
  enabledClearButton?: boolean
  onChange?: (value: number | undefined) => void
  className?: string
  isPublic?: boolean
  disabled?: boolean
  id?: string
  'aria-invalid'?: boolean
}

interface FormFieldProps extends BaseAppointmentCategoryComboboxFieldProps {
  type: 'formField'
  field: AppointmentCategoryFieldAdapter
}

interface OpenFieldProps extends BaseAppointmentCategoryComboboxFieldProps {
  type: 'openField'
  field?: AppointmentCategoryFieldAdapter
  value?: number | string | null
}

export type AppointmentCategoryComboboxFieldProps = FormFieldProps | OpenFieldProps

export default function AppointmentCategoryComboboxField(props: AppointmentCategoryComboboxFieldProps) {
  const { t } = useTranslation()
  const {
    type,
    field,
    onChange,
    placeholder = t('appointments.form.category_placeholder') || 'Select category...',
    searchPlaceholder = t('appointments.filters.search_placeholder') || 'Search category...',
    emptyMessage = t('appointments.form.category_none') || 'No categories found',
    enabledClearButton,
    className,
    isPublic = false,
    disabled,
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

  const rawValue = type === 'openField'
    ? (propsValue !== undefined && propsValue !== null ? propsValue : internalValue)
    : field?.value

  const value: number | undefined =
    rawValue !== undefined && rawValue !== null && rawValue !== ''
      ? Number(rawValue)
      : undefined

  // Pre-fetch category list to resolve initial label if not already loaded
  const { data: publicInitialCategories } = usePublicCategories()
  const { data: authInitialCategories } = useAppointmentCategories(
    { is_active: true },
    { enabled: !isPublic && !!value && !selectedLabel }
  )

  const infinitePublic = useInfinitePublicCategories(
    { search: debouncedSearch || undefined, perPage: 15 },
    { enabled: !!isPublic && open }
  )

  const infiniteAuth = useInfiniteAppointmentCategories(
    { search: debouncedSearch || undefined, per_page: 15, is_active: true },
    { enabled: !isPublic && open }
  )

  const activeQuery = isPublic ? infinitePublic : infiniteAuth

  const categories = useMemo(() => {
    const pages = activeQuery.data?.pages ?? []
    return pages.flatMap((p) => p.data) ?? []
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

  const initialList = isPublic ? publicInitialCategories?.data : authInitialCategories?.data

  const selectedName = selectedLabel
    ?? initialList?.find((c) => Number(c.id) === value)?.attributes.name
    ?? categories.find((c: AppointmentCategoryResource) => Number(c.id) === value)?.attributes.name

  const handleSelect = (categoryId: number, categoryName: string) => {
    if (type === 'openField' && propsValue === undefined) {
      setInternalValue(categoryId)
    }
    setSelectedLabel(categoryName)
    if (type === 'formField') field.onChange(categoryId)
    onChange?.(categoryId)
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
      <span className="truncate">{value && selectedName ? selectedName : placeholder}</span>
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
              placeholder={searchPlaceholder}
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
                    {categories.map((category: AppointmentCategoryResource) => (
                      <CommandItem
                        value={String(category.id)}
                        key={category.id}
                        onSelect={() => handleSelect(Number(category.id), category.attributes.name)}
                      >
                        {category.attributes.color && (
                          <span
                            className="w-3 h-3 rounded-full shrink-0"
                            style={{ backgroundColor: category.attributes.color }}
                          />
                        )}
                        <span className="truncate">{category.attributes.name}</span>
                        <Check
                          className={cn(
                            "ml-auto shrink-0",
                            Number(category.id) === value ? "opacity-100" : "opacity-0"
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
