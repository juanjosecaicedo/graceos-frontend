"use client";

import Link from "next/link";
import { Loader2Icon, XIcon } from "lucide-react";
import { useTranslation } from "@/context/i18n-context";
import { useAuth } from "@/context/auth-context";
import { Button } from "@/components/ui/button";
import { PERMISSIONS } from "@/lib/permissions";
import { ChannelPeopleSection } from "./channel-people-section";
import { useChannelPeople } from "../hooks/useChannelPeople";
import type { Conversation } from "../types";

interface Props {
  conversation: Conversation;
  onClose: () => void;
}

export function ChannelPeoplePanel({ conversation, onClose }: Props) {
  const { t } = useTranslation();
  const { hasPermission } = useAuth();
  const { data: people, isLoading, isError, refetch } = useChannelPeople(conversation.id);
  const teamId = conversation.subject?.id;

  return (
    <aside
      aria-label={t("chat.team.people")}
      onKeyDown={(event) => event.key === "Escape" && onClose()}
      className="absolute inset-y-0 right-0 z-20 flex w-full flex-col border-l bg-background shadow-lg @lg:w-80 @3xl:static @3xl:z-auto @3xl:shadow-none"
    >
      <div className="flex h-16 shrink-0 items-center justify-between border-b pr-2 pl-4">
        <h3 className="text-base font-semibold">{t("chat.team.people")}</h3>
        <Button type="button" variant="ghost" size="icon" autoFocus onClick={onClose} aria-label={t("chat.team.close_people")} className="size-11">
          <XIcon className="size-5" aria-hidden="true" />
        </Button>
      </div>

      <div className="flex-1 space-y-5 overflow-y-auto p-4">
        {isLoading ? <Loader2Icon className="mx-auto my-8 size-5 animate-spin text-muted-foreground" /> : null}
        {isError ? (
          <div className="space-y-3 py-6 text-center text-sm text-muted-foreground">
            <p>{t("chat.team.people_error")}</p>
            <Button type="button" variant="outline" size="sm" onClick={() => refetch()}>{t("chat.team.retry")}</Button>
          </div>
        ) : null}
        {people ? (
          <>
            <ChannelPeopleSection title={t("chat.team.leaders")} people={people.leaders} empty={t("chat.team.no_leaders")} />
            <ChannelPeopleSection title={t("chat.team.members")} people={people.members} empty={t("chat.team.no_members")} />
            {teamId && hasPermission(PERMISSIONS.TEAMS.VIEW) ? (
              <Button asChild variant="outline" className="h-11 w-full">
                <Link href={`/teams/${teamId}`}>{t("chat.team.manage")}</Link>
              </Button>
            ) : null}
            <ChannelPeopleSection
              title={t("chat.team.readers")}
              people={people.readers}
              note={t("chat.team.readers_note")}
            />
          </>
        ) : null}
      </div>
    </aside>
  );
}
