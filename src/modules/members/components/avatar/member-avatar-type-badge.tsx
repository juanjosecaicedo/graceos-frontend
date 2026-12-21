import { Badge } from "@/components/ui/badge";
import { useTranslation } from "@/context/i18n-context";
import type { MemberAvatarType } from "@/modules/members/types/avatar";

const VARIANTS: Record<MemberAvatarType, "default" | "secondary" | "outline"> = {
  photo: "default",
  preset: "secondary",
  initials: "outline",
};

export function MemberAvatarTypeBadge({ type }: { type?: MemberAvatarType | null }) {
  const { t } = useTranslation();
  const value = type ?? "initials";

  return (
    <Badge variant={VARIANTS[value]} className="text-xs font-medium text-nowrap">
      {t(`members.avatar.types.${value}`)}
    </Badge>
  );
}
