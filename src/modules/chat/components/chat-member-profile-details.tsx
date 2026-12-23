"use client";

import { useTranslation } from "@/context/i18n-context";
import type { ChatMemberProfile } from "../types";

export function ChatMemberProfileDetails({ profile }: { profile: ChatMemberProfile }) {
  const { t } = useTranslation();

  return (
    <dl className="mt-4 w-full divide-y rounded-xl border text-sm">
      {profile.church_name ? (
        <div className="px-4 py-3">
          <dt className="text-xs text-muted-foreground">{t("chat.profile.church")}</dt>
          <dd className="mt-0.5 font-medium">{profile.church_name}</dd>
        </div>
      ) : null}
      <div className="px-4 py-3">
        <dt className="text-xs text-muted-foreground">{t("chat.profile.teams")}</dt>
        <dd className="mt-1.5 flex flex-wrap gap-1.5">
          {profile.teams.length ? profile.teams.map((team) => (
            <span key={team} className="rounded-full bg-muted px-2.5 py-1 text-[13px]">{team}</span>
          )) : <span className="text-muted-foreground">{t("chat.profile.no_teams")}</span>}
        </dd>
      </div>
    </dl>
  );
}
