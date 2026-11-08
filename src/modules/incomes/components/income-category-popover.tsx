import { Check, ChevronsUpDown } from "lucide-react"
import Link from "next/link"
import { cn } from "cn"
import { Button } from "@/components/ui/button"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command"
import type { TFunction } from "@/context/i18n-context"

interface IncomeCategoryPopoverProps {
  id: string
  value?: number
  onChange: (val: number) => void
  invalid?: boolean
  incomeCategories: { id: number; name: string }[]
  categoryOpen: boolean
  setCategoryOpen: (open: boolean) => void
  comboboxId: string
  t: TFunction
}

export function IncomeCategoryPopover({
  id,
  value,
  onChange,
  invalid,
  incomeCategories,
  categoryOpen,
  setCategoryOpen,
  comboboxId,
  t,
}: IncomeCategoryPopoverProps) {
  return (
    <Popover open={categoryOpen} onOpenChange={setCategoryOpen}>
      <PopoverTrigger asChild>
        <Button id={id} variant="outline" role="combobox" aria-expanded={categoryOpen} aria-controls={comboboxId} aria-invalid={invalid} className={cn("w-full justify-between", !value && "text-muted-foreground")}>
          {value ? incomeCategories.find((c) => c.id === value)?.name : t("incomes.form.category_placeholder")}
          <ChevronsUpDown className="opacity-50" aria-hidden="true" />
        </Button>
      </PopoverTrigger>
      <PopoverContent id={comboboxId} className="w-[220px] p-0">
        <Command>
          <CommandInput placeholder={t("incomes.form.category_search_placeholder")} className="h-9" />
          <CommandList>
            <CommandEmpty className="py-4 text-center text-sm">
              <p className="text-muted-foreground">{t("incomes.form.category_empty")}</p>
              <Link href="/finances/income-categories" className="mt-1 inline-block text-primary underline underline-offset-4">{t("incomes.form.create_categories")}</Link>
            </CommandEmpty>
            <CommandGroup>
              {incomeCategories.map((c) => (
                <CommandItem key={c.id} value={c.name} onSelect={() => { onChange(c.id); setCategoryOpen(false) }}>
                  {c.name}
                  <Check aria-hidden="true" className={cn("ml-auto", c.id === value ? "opacity-100" : "opacity-0")} />
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
}

