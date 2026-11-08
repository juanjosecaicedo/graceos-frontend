import { Check } from "lucide-react";
import { cn } from "cn";
import { CommandItem } from "@/components/ui/command";
import { CommercialUserResource } from "../types/commercial-users";

interface Props {
  user: CommercialUserResource;
  isSelected: boolean;
  onSelect: () => void;
}

export function CommercialUserComboboxItem({ user, isSelected, onSelect }: Props) {
  return (
    <CommandItem value={user.id} onSelect={onSelect}>
      <Check className={cn("mr-2 h-4 w-4", isSelected ? "opacity-100" : "opacity-0")} aria-hidden="true" />
      <div className="flex flex-col">
        <span className="font-medium">{user.attributes.name}</span>
        <span className="text-xs text-muted-foreground">
          {user.attributes.document} - {user.attributes.contact_information?.data?.attributes.email}
        </span>
      </div>
    </CommandItem>
  );
}

