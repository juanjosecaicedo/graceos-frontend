import { Check, ChevronsUpDown } from "lucide-react"
import Link from "next/link"
import { cn } from "cn"
import { Button } from "@/components/ui/button"
import { ColorDot } from "@/components/ui/color-dot"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command"
import type { DonationCategoryResource } from "@/modules/donations/types/campaigns"
import type { TFunction } from "@/context/i18n-context"

interface CampaignCategoryPopoverProps {
  id: string
  comboboxId: string
  value?: number
  onSelect: (categoryId: number) => void
  invalid?: boolean
  categories: DonationCategoryResource[]
  categoryOpen: boolean
  setCategoryOpen: (open: boolean) => void
  t: TFunction
}

export function CampaignCategoryPopover({
  id,
  comboboxId,
  value,
  onSelect,
  invalid,
  categories,
  categoryOpen,
  setCategoryOpen,
  t,
}: CampaignCategoryPopoverProps) {
  return (
    <>
      <Popover open={categoryOpen} onOpenChange={setCategoryOpen}>
        <PopoverTrigger asChild>
          <Button id={id} type="button" aria-invalid={invalid} variant="outline" role="combobox" aria-expanded={categoryOpen} aria-controls={comboboxId} className={cn("w-full justify-between", !value && "text-muted-foreground")}>
            {value ? categories.find((c) => Number(c.id) === value)?.attributes.name : t("donations.campaigns.fields.category_placeholder")}
            <ChevronsUpDown className="opacity-50" aria-hidden="true" />
          </Button>
        </PopoverTrigger>
        <PopoverContent id={comboboxId} className="w-[220px] p-0">
          <Command>
            <CommandInput placeholder={t("donations.campaigns.fields.category_search")} className="h-9" />
            <CommandList>
              <CommandEmpty>{t("donations.campaigns.fields.category_empty")}</CommandEmpty>
              <CommandGroup>
                {categories.map((cat) => (
                  <CommandItem key={cat.id} value={cat.attributes.name} onSelect={() => { onSelect(Number(cat.id)); setCategoryOpen(false) }}>
                    <ColorDot color={cat.attributes.color} className="mr-2" aria-hidden="true" />
                    {cat.attributes.name}
                    <Check aria-hidden="true" className={cn("ml-auto", Number(cat.id) === value ? "opacity-100" : "opacity-0")} />
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
      {categories.length === 0 && (
        <Link className="text-sm underline mt-1" href="/finances/donation-categories">
          {t("donations.campaigns.actions.create_category")}
        </Link>
      )}
    </>
  )
}

