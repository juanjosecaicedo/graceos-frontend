'use client'

import { Check, ChevronsUpDown, Loader2, XIcon } from "lucide-react"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command"
import { Button } from "@/components/ui/button"
import { cn } from "cn"
import {
  useInfinitePublicCategories,
  usePublicCategories,
} from "@/modules/appointments/hooks/usePublicAppointments"
import { AppointmentCategoryResource } from "@/modules/appointments/types"
import { useTranslation } from "@/context/i18n-context"
import { useEffect, useId, useMemo, useRef, useState } from "react"

interface CategoryFieldAdapter {
  value?: unknown
  onChange: (...event: unknown[]) => void
}

interface BaseCategoryComboboxFieldProps {
  placeholder?: string
  emptyMessage?: string
  enabledClearButton?: boolean
  onChange?: (value: string | number | undefined) => void
  className?: string
  disabled?: boolean
  id?: string
  'aria-invalid'?: boolean
  isPublic?: boolean
}

interface FormFieldProps extends BaseCategoryComboboxFieldProps {
  type: 'formField'
  field: CategoryFieldAdapter
}

interface OpenFieldProps extends BaseCategoryComboboxFieldProps {
  type: 'openField'
  field?: CategoryFieldAdapter
  value?: string | number | null
}

export type CategoryComboboxFieldProps = FormFieldProps | OpenFieldProps

export default function AppointmentCategoryComboboxField(props: CategoryComboboxFieldProps) {
  const { t } = useTranslation()
  const {
    type,
    field,
    onChange,
    placeholder = t('appointments.form.category_placeholder') || 'Select category',
    emptyMessage = t('appointments.categories.empty') || 'No categories found',
    enabledClearButton,
    className,
    disabled,
  } = props
  const propsValue = type === 'openField' ? props.value : undefined

  const [open, setOpen] = useState(false)
  const [internalValue, setInternalValue] = useState<string | number | undefined>(undefined)
  const [selectedLabel, setSelectedLabel] = useState<string | undefined>(undefined)
  const [searchValue, setSearchValue] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const bottomRef = useRef<HTMLDivElement>(null)
  const comboboxId = useId()

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(searchValue), 300)
    return () => clearTimeout(timer)
  }, [searchValue])

  const value: string | number | undefined = type === 'openField'
    ? (propsValue !== undefined && propsValue !== null ? propsValue : internalValue)
    : (field?.value as string | number | undefined)

  const { data: initialCategoriesData } = usePublicCategories()

  const activeQuery = useInfinitePublicCategories(
    { search: debouncedSearch || undefined, perPage: 15 },
    { enabled: open }
  )

  const categories = useMemo(() => {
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

  const selectedCategory =
    categories.find((c: AppointmentCategoryResource) => String(c.id) === String(value)) ??
    initialCategoriesData?.data.find((c: AppointmentCategoryResource) => String(c.id) === String(value))

  const selectedName = selectedLabel ?? selectedCategory?.attributes.name

  const handleSelect = (categoryId: string | number, categoryName: string) => {
    if (type === 'openField' && propsValue === undefined) {
      setInternalValue(categoryId)
    }
    setSelectedLabel(categoryName)
    if (type === 'formField' && field) field.onChange(categoryId)
    onChange?.(categoryId)
    setOpen(false)
  }

  const handleClear = () => {
    if (type === 'openField' && propsValue === undefined) {
      setInternalValue(undefined)
    }
    setSelectedLabel(undefined)
    if (type === 'formField' && field) field.onChange(undefined)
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
      className={cn("w-full justify-between font-normal h-11", !value && "text-muted-foreground", className)}
    >
      <span className="truncate flex items-center gap-2">
        {selectedCategory?.attributes.color && (
          <span
            className="w-3 h-3 rounded-full shrink-0"
            style={{ backgroundColor: selectedCategory.attributes.color }}
          />
        )}
        {value ? selectedName : placeholder}
      </span>
      <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
    </Button>
  )

  return (
    <>
      <Popover open={open} onOpenChange={(o) => { setOpen(o); if (!o) setSearchValue('') }}>
        <PopoverTrigger asChild>
          {triggerButton}
        </PopoverTrigger>
        <PopoverContent id={comboboxId} className="p-0 w-(--radix-popover-trigger-width) md:w-md" align="start">
          <Command shouldFilter={false}>
            <CommandInput
              placeholder={t('appointments.filters.search_placeholder') || 'Search category...'}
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
                        onSelect={() => handleSelect(category.id, category.attributes.name)}
                      >
                        {category.attributes.color && (
                          <span
                            className="w-3 h-3 rounded-full shrink-0"
                            style={{ backgroundColor: category.attributes.color }}
                          />
                        )}
                        <div>
                          <p className="truncate flex-1">{category.attributes.name}</p>
                          {category.attributes.description && (
                            <small className="text-xs text-muted-foreground">{category.attributes.description}</small>
                          )}
                        </div>
                        <Check
                          className={cn(
                            "ml-auto shrink-0",
                            String(category.id) === String(value) ? "opacity-100" : "opacity-0"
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
