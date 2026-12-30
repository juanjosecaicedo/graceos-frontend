"use client";

import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import UserAvatar from "@/components/user-avatar";
import { useTranslation } from "@/context/i18n-context";
import type { FamilyMemberItem } from "../../../types/family";

export function FamilyList({ memberId, members }: { memberId: string; members: FamilyMemberItem[] }) {
  const { t, locale } = useTranslation();
  const relatives = members.filter((item) => String(item.member_id) !== memberId);

  if (relatives.length === 0) {
    return <p className="text-muted-foreground">{t("members.family.no_members")}</p>;
  }

  return (
    <ul className="flex flex-col gap-1">
      {relatives.map((item) => {
        const name = item.member?.full_name ?? `#${item.member_id}`;
        return (
          <li key={item.id}>
            <Link href={`/${locale}/members/${item.member_id}`} className="-mx-2 flex min-h-12 items-center gap-3 rounded-lg px-2 hover:bg-muted">
              <UserAvatar name={name} color={item.member?.color} avatar={item.member?.avatar_url} className="size-9 shrink-0" />
              <span className="min-w-0 flex-1">
                <span className="block font-semibold wrap-break-word">{name}</span>
                <span className="text-muted-foreground">{t(`members.family.relationships.${item.relationship}`)}</span>
              </span>
              {item.is_primary_contact && <Badge variant="outline">{t("members.family.primary_contact")}</Badge>}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
