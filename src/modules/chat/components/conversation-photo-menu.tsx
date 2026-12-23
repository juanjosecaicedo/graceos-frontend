"use client";

import { useRef } from "react";
import { CameraIcon, ImagePlusIcon, Loader2Icon, Trash2Icon } from "lucide-react";
import { toast } from "@/lib/toast";
import { useTranslation } from "@/context/i18n-context";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useConversationPhoto } from "../hooks/useConversationPhoto";
import type { Conversation } from "../types";

const TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_BYTES = 4 * 1024 * 1024;

/** Para quien administra el grupo: poner, cambiar o quitar su foto. */
export function ConversationPhotoMenu({ conversation }: { conversation: Conversation }) {
  const { t } = useTranslation();
  const input = useRef<HTMLInputElement>(null);
  const photo = useConversationPhoto(conversation.id);

  const pick = (file: File | undefined) => {
    if (!file) return;
    if (!TYPES.includes(file.type) || file.size > MAX_BYTES) {
      toast.error(t("chat.photo.invalid"));
      return;
    }
    photo.mutate(file);
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button type="button" variant="ghost" size="icon" disabled={photo.isPending}
          aria-label={t("chat.photo.menu")} title={t("chat.photo.menu")} className="size-11 shrink-0">
          {photo.isPending ? <Loader2Icon className="size-5 animate-spin" /> : <CameraIcon className="size-5" aria-hidden="true" />}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel>{t("chat.photo.menu")}</DropdownMenuLabel>
        <DropdownMenuItem onSelect={() => input.current?.click()}>
          <ImagePlusIcon aria-hidden="true" />
          {t(conversation.photo_url ? "chat.photo.change" : "chat.photo.add")}
        </DropdownMenuItem>
        {conversation.photo_url ? (
          <DropdownMenuItem variant="destructive" onSelect={() => photo.mutate(null)}>
            <Trash2Icon aria-hidden="true" />
            {t("chat.photo.remove")}
          </DropdownMenuItem>
        ) : null}
      </DropdownMenuContent>
      <input ref={input} type="file" accept={TYPES.join(",")} className="hidden"
        onChange={(e) => { pick(e.target.files?.[0]); e.target.value = ""; }} />
    </DropdownMenu>
  );
}
