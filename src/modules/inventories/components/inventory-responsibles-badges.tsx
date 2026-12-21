import { Badge } from "@/components/ui/badge";
import UserAvatar from "@/components/user-avatar";
import type { InventoryResponsibleMember } from "../types";

interface InventoryResponsiblesBadgesProps {
  responsibles?: InventoryResponsibleMember[];
  maxVisible?: number;
  emptyLabel: string;
  moreLabel?: (count: number) => string;
}

export function InventoryResponsiblesBadges({
  responsibles = [],
  maxVisible = 2,
  emptyLabel,
  moreLabel = (count) => `+${count}`,
}: InventoryResponsiblesBadgesProps) {
  if (!responsibles.length) {
    return <span className="text-xs text-muted-foreground">{emptyLabel}</span>;
  }

  const visible = responsibles.slice(0, maxVisible);
  const remaining = responsibles.length - visible.length;

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {visible.map((member) => (
        <Badge
          key={member.id}
          variant="outline"
          className="flex items-center gap-1.5 py-0.5 pl-1 pr-2 font-normal"
        >
          <UserAvatar
            name={member.attributes.full_name}
            color={member.attributes.color}
            avatar={member.attributes.avatar_url ?? undefined}
            className="size-4"
            initialsClassName="text-[8px]"
          />
          <span className="max-w-[140px] truncate text-xs text-foreground">
            {member.attributes.full_name}
          </span>
        </Badge>
      ))}
      {remaining > 0 && (
        <Badge variant="secondary" className="text-xs px-1.5 py-0.5">
          {moreLabel(remaining)}
        </Badge>
      )}
    </div>
  );
}

