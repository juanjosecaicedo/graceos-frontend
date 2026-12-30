"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/context/i18n-context";
import { useMemberFamily } from "../../hooks/useMemberFamily";
import type { MemberAttributes } from "../../types/members";
import { getPendingItems, type PendingItem } from "../../utils/memberProfile";
import type { OpenForm } from "./member-profile";

export function PendingNotice({ memberId, attrs, onComplete }: {
  memberId: string;
  attrs: MemberAttributes;
  onComplete: (form: OpenForm) => void;
}) {
  const { t, locale } = useTranslation();
  const { data } = useMemberFamily(memberId);
  const items = getPendingItems(attrs, data && Boolean(data.data.family));

  if (items.length === 0) return null;

  const label = (item: PendingItem) => t(`members.profile.pending.${item}`);

  return (
    <section
      aria-label={t("members.profile.pending.label")}
      className="flex flex-col gap-3 rounded-xl bg-amber-500/10 px-4 py-3 text-sm sm:flex-row sm:items-center sm:justify-between"
    >
      <p className="font-semibold text-amber-800 dark:text-amber-200">
        {items.length === 1 ? t("members.profile.pending.one") : t("members.profile.pending.many", { count: items.length })}
      </p>
      <div className="flex flex-wrap gap-2">
        {items.map((item) =>
          item === "skills" ? (
            <Button key={item} asChild variant="outline" className="h-11 sm:h-9">
              <Link href={`/${locale}/members/${memberId}/edit#section-ministerial`}>{label(item)}</Link>
            </Button>
          ) : (
            <Button key={item} variant="outline" className="h-11 sm:h-9" onClick={() => onComplete(item)}>{label(item)}</Button>
          ),
        )}
      </div>
    </section>
  );
}
