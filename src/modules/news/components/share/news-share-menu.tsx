"use client";

import { useState } from "react";
import { Link2, MessageCircle, MessagesSquare, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useTranslation } from "@/context/i18n-context";
import { toast } from "@/lib/toast";
import { NewsResource } from "@/modules/news/types";
import { NewsShareChatDialog } from "./news-share-chat-dialog";

interface NewsShareMenuProps {
  item: NewsResource;
  onShared: () => void;
}

/** Only news for the whole network have a public link; the rest can go to a chat. */
export function NewsShareMenu({ item, onShared }: NewsShareMenuProps) {
  const { t } = useTranslation();
  const [chatOpen, setChatOpen] = useState(false);
  const { title, public_url } = item.attributes;
  const message = public_url ? `${title}\n${public_url}` : title;

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(public_url ?? "");
      toast.success(t("news.share.copied"));
      onShared();
    } catch {
      toast.error(t("news.share.copy_error"));
    }
  };

  const openWhatsapp = () => {
    window.open(`https://wa.me/?text=${encodeURIComponent(message)}`, "_blank", "noopener,noreferrer");
    onShared();
  };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" aria-label={t("news.social.share")} className="h-10 min-w-10 px-2 sm:px-3">
            <Share2 />
            <span className="hidden sm:inline">{t("news.social.share")}</span>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-64">
          <DropdownMenuItem disabled={!public_url} onClick={copyLink}><Link2 />{t("news.share.copy")}</DropdownMenuItem>
          <DropdownMenuItem disabled={!public_url} onClick={openWhatsapp}><MessageCircle />{t("news.share.whatsapp")}</DropdownMenuItem>
          <DropdownMenuItem onClick={() => setChatOpen(true)}><MessagesSquare />{t("news.share.chat")}</DropdownMenuItem>
          {!public_url && (
            <DropdownMenuLabel className="text-xs font-normal text-muted-foreground">{t("news.share.not_public")}</DropdownMenuLabel>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
      {chatOpen && <NewsShareChatDialog message={message} onClose={() => setChatOpen(false)} onShared={onShared} />}
    </>
  );
}
