"use client";

import { useTranslation } from "@/context/i18n-context";
import UserAvatar from "@/components/user-avatar";
import { cn } from "@/lib/utils";
import { kidsCheckinApi } from "../../api-client/kids-checkin";
import { KidPickupPersonResource } from "../../types";

interface Props {
  person: KidPickupPersonResource;
  selected: boolean;
  onSelect: () => void;
}

export function PickupPersonTile({ person, selected, onSelect }: Props) {
  const { t } = useTranslation();
  const a = person.attributes;
  const photo = a.has_photo ? kidsCheckinApi.photoUrl(person.id) : undefined;

  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={onSelect}
      className={cn(
        "flex min-h-20 items-center gap-3 rounded-xl border p-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        selected ? "border-primary bg-primary/5" : "hover:bg-muted/50"
      )}
    >
      <UserAvatar name={a.name} avatar={photo} className="h-16 w-16" />
      <span className="min-w-0">
        <span className="block font-medium">{a.name}</span>
        <span className="block text-xs text-muted-foreground">
          {a.is_guardian ? t("kids_checkin.checkout.guardian") : a.relationship ?? t("kids_checkin.checkout.authorized")}
        </span>
        {a.document_last4 && (
          <span className="block text-xs text-muted-foreground">{t("kids_checkin.checkout.document", { last4: a.document_last4 })}</span>
        )}
        {!a.has_photo && <span className="block text-xs text-destructive">{t("kids_checkin.checkout.no_photo")}</span>}
      </span>
    </button>
  );
}
