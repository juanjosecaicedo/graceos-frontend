"use client";

import { Check, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/context/i18n-context";
import { useCopyToClipboard } from "@/hooks/use-copy-to-clipboard";
import type { MemberAttributes } from "../../../types/members";
import { telHref } from "../../../utils/memberProfile";
import { ProfileSection } from "../profile-section";

export function ContactCard({ attrs }: { attrs: MemberAttributes }) {
  const { t } = useTranslation();
  const { copyToClipboard, valueCopied } = useCopyToClipboard();
  const rows = [
    { key: "phone", value: attrs.phone, href: attrs.phone && telHref(attrs.phone) },
    { key: "email", value: attrs.email, href: attrs.email && `mailto:${attrs.email}` },
    { key: "address", value: [attrs.address, attrs.city].filter(Boolean).join(", "), href: null },
  ];

  return (
    <ProfileSection title={t("members.profile.contact.title")}>
      <dl className="flex flex-col gap-3">
        {rows.map(({ key, value, href }) => (
          <div key={key} className="flex items-center gap-2">
            <div className="min-w-0 flex-1">
              <dt className="text-xs text-muted-foreground">{t(`members.detail.${key}`)}</dt>
              <dd className="font-medium wrap-anywhere">
                {!value && <span className="font-normal text-muted-foreground">{t("members.profile.not_recorded")}</span>}
                {value && (href ? <a href={href} className="underline-offset-4 hover:underline">{value}</a> : value)}
              </dd>
            </div>
            {value && (
              <Button
                variant="ghost"
                size="icon"
                className="size-11 text-muted-foreground sm:size-9"
                aria-label={t(valueCopied === value ? "members.profile.contact.copied" : `members.profile.contact.copy_${key}`)}
                onClick={() => copyToClipboard(value)}
              >
                {valueCopied === value ? <Check /> : <Copy />}
              </Button>
            )}
          </div>
        ))}
      </dl>
    </ProfileSection>
  );
}
