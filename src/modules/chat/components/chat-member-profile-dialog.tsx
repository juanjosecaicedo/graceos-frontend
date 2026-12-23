"use client";

import { Loader2Icon } from "lucide-react";
import { useTranslation } from "@/context/i18n-context";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ChatAvatar } from "./chat-avatar";
import { ChatMemberProfileDetails } from "./chat-member-profile-details";
import { formatLastSeen } from "./chat-time-helper";
import { useChatMemberProfile } from "../hooks/useChatMemberProfile";

interface Props {
  conversationId: number;
  memberId: number | null;
  onClose: () => void;
}

/** Perfil de quien escribe: su foto en grande, su iglesia y los equipos. */
export function ChatMemberProfileDialog({ conversationId, memberId, onClose }: Props) {
  const { t, locale } = useTranslation();
  const { data: profile, isLoading, isError } = useChatMemberProfile(conversationId, memberId);

  return (
    <Dialog open={memberId !== null} onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>{t("chat.profile.title")}</DialogTitle>
          <DialogDescription className="sr-only">{profile?.name ?? t("chat.profile.loading")}</DialogDescription>
        </DialogHeader>
        {isLoading ? (
          <p className="flex items-center justify-center gap-2 py-10 text-sm text-muted-foreground">
            <Loader2Icon className="size-4 animate-spin" aria-hidden="true" />
            {t("chat.profile.loading")}
          </p>
        ) : isError || !profile ? (
          <p className="py-10 text-center text-sm text-muted-foreground">{t("chat.profile.error")}</p>
        ) : (
          <div className="flex flex-col items-center gap-1 pt-2">
            {profile.avatar ? (
              <a href={profile.avatar} target="_blank" rel="noreferrer" aria-label={t("chat.profile.photo", { name: profile.name })}>
                <ChatAvatar name={profile.name} avatarUrl={profile.avatar} color={profile.color} className="size-36 text-4xl" />
              </a>
            ) : (
              <ChatAvatar name={profile.name} color={profile.color} className="size-36 text-4xl" />
            )}
            <p className="mt-3 text-center text-xl font-semibold">{profile.name}</p>
            {profile.last_seen_at ? (
              <p className="text-sm text-muted-foreground">{formatLastSeen(profile.last_seen_at, false, t, locale)}</p>
            ) : null}
            <ChatMemberProfileDetails profile={profile} />
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
