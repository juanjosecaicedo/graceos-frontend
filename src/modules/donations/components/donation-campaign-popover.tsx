import { Check, ChevronsUpDown } from "lucide-react"
import { cn } from "cn"
import { Button } from "@/components/ui/button"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command"
import type { CampaignResource } from "@/modules/donations/types/campaigns"
import type { TFunction } from "@/context/i18n-context"

interface DonationCampaignPopoverProps {
  id: string
  listboxId: string
  value?: number
  onSelect: (campaignId: number) => void
  invalid?: boolean
  campaigns: CampaignResource[]
  campaignOpen: boolean
  setCampaignOpen: (open: boolean) => void
  t: TFunction
}

export function DonationCampaignPopover({
  id,
  listboxId,
  value,
  onSelect,
  invalid,
  campaigns,
  campaignOpen,
  setCampaignOpen,
  t,
}: DonationCampaignPopoverProps) {
  return (
    <Popover open={campaignOpen} onOpenChange={setCampaignOpen}>
      <PopoverTrigger asChild>
        <Button id={id} type="button" aria-invalid={invalid} variant="outline" role="combobox" aria-expanded={campaignOpen} aria-controls={listboxId} className={cn("w-full justify-between", !value && "text-muted-foreground")}>
          {value ? campaigns.find((c) => Number(c.id) === value)?.attributes.name : t("donations.fields.campaign_placeholder")}
          <ChevronsUpDown className="opacity-50" aria-hidden="true" />
        </Button>
      </PopoverTrigger>
      <PopoverContent id={listboxId} className="w-[220px] p-0">
        <Command>
          <CommandInput placeholder={t("donations.fields.campaign_search")} className="h-9" />
          <CommandList>
            <CommandEmpty>{t("donations.fields.campaign_empty")}</CommandEmpty>
            <CommandGroup>
              {campaigns.map((c) => (
                <CommandItem key={c.id} value={c.attributes.name} onSelect={() => { onSelect(Number(c.id)); setCampaignOpen(false) }}>
                  {c.attributes.name}
                  <Check aria-hidden="true" className={cn("ml-auto", Number(c.id) === value ? "opacity-100" : "opacity-0")} />
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
}

