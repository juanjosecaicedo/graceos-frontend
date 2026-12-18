"use client";

import { UsersIcon } from "lucide-react";
import { useTranslation } from "@/context/i18n-context";
import { Button } from "@/components/ui/button";

interface Props {
  isOpen: boolean;
  onToggle: () => void;
}

export function ChannelPeopleButton({ isOpen, onToggle }: Props) {
  const { t } = useTranslation();

  return (
    <Button
      type="button"
      variant={isOpen ? "secondary" : "outline"}
      onClick={onToggle}
      aria-expanded={isOpen}
      aria-label={t("chat.team.people")}
      className="ml-auto h-11 shrink-0 px-3"
    >
      <UsersIcon className="size-4" aria-hidden="true" />
      <span className="hidden @lg:inline">{t("chat.team.people")}</span>
    </Button>
  );
}
