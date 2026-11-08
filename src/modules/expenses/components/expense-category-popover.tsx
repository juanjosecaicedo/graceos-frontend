import { Check, ChevronsUpDown } from "lucide-react"
import Link from "next/link"
import { cn } from "cn"
import { Button } from "@/components/ui/button"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command"
import type { TFunction } from "@/context/i18n-context"

interface ExpenseCategoryPopoverProps {
  id: string
  value?: number
  onChange: (val: number) => void
  invalid?: boolean
  expenseCategories: { id: number; name: string }[]
  categoryOpen: boolean
  setCategoryOpen: (open: boolean) => void
  comboboxId: string
  t: TFunction
}

export function ExpenseCategoryPopover({
  id,
  value,
  onChange,
  invalid,
  expenseCategories,
  categoryOpen,
  setCategoryOpen,
  comboboxId,
  t,
}: ExpenseCategoryPopoverProps) {
  return (
    <>
      <Popover open={categoryOpen} onOpenChange={setCategoryOpen}>
        <PopoverTrigger asChild>
          <Button id={id} variant="outline" role="combobox" aria-expanded={categoryOpen} aria-controls={comboboxId} aria-invalid={invalid} className={cn("w-full justify-between", !value && "text-muted-foreground")}>
            {value ? expenseCategories.find((c) => c.id === value)?.name : t("expenses.form.category_placeholder")}
            <ChevronsUpDown className="opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent id={comboboxId} className="w-[220px] p-0">
          <Command>
            <CommandInput placeholder={t("expenses.form.category_search_placeholder")} className="h-9" />
            <CommandList>
              <CommandEmpty>{t("expenses.form.category_empty")}</CommandEmpty>
              <CommandGroup>
                {expenseCategories.map((cat) => (
                  <CommandItem key={cat.id} value={cat.name} onSelect={() => { onChange(cat.id); setCategoryOpen(false) }}>
                    {cat.name}
                    <Check className={cn("ml-auto", cat.id === value ? "opacity-100" : "opacity-0")} />
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
      {expenseCategories.length === 0 && (
        <Link className="text-sm underline mt-1" href="/finances/expense-categories">
          {t("expenses.form.create_categories")}
        </Link>
      )}
    </>
  )
}

