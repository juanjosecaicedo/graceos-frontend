"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { SearchIcon, Loader2Icon, MessageSquarePlusIcon } from "lucide-react";
import { useTranslation } from "@/context/i18n-context";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { chatApi } from "../api/chatApi";
import { chatKeys } from "../types/chat-keys";
import { ContactListItem } from "./contact-list-item";
import type { ChatUser } from "../types";

interface NewChatModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelectUser: (user: ChatUser) => void;
  isOnlineUser: (userId: number) => boolean;
}

export function NewChatModal({
  open,
  onOpenChange,
  onSelectUser,
  isOnlineUser,
}: NewChatModalProps) {
  const { t } = useTranslation();
  const [search, setSearch] = useState("");

  const { data: contacts = [], isLoading } = useQuery({
    queryKey: chatKeys.contacts(search),
    queryFn: () => chatApi.getContacts(search),
    enabled: open,
    staleTime: 1000 * 60,
  });

  const handleSelect = (contact: ChatUser) => {
    onSelectUser(contact);
    onOpenChange(false);
    setSearch("");
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md p-0 overflow-hidden">
        <DialogHeader className="p-4 pb-2">
          <DialogTitle className="flex items-center gap-2 text-base font-semibold">
            <MessageSquarePlusIcon className="size-5 text-primary" />
            {t("chat.modal.title")}
          </DialogTitle>
          <DialogDescription className="text-xs">{t("chat.modal.description")}</DialogDescription>
        </DialogHeader>

        <div className="px-4 pb-2">
          <div className="relative">
            <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t("chat.modal.search_placeholder")}
              className="pl-9 text-sm"
              autoFocus
            />
          </div>
        </div>

        <div className="max-h-[360px] overflow-y-auto px-2 pb-4">
          {isLoading ? (
            <div className="flex items-center justify-center p-8">
              <Loader2Icon className="size-6 animate-spin text-muted-foreground" />
            </div>
          ) : contacts.length === 0 ? (
            <div className="p-6 text-center text-xs text-muted-foreground">{t("chat.modal.no_users")}</div>
          ) : (
            <div className="space-y-1">
              {contacts.map((contact) => (
                <ContactListItem
                  key={contact.id}
                  contact={contact}
                  isOnline={isOnlineUser(contact.id)}
                  onSelect={() => handleSelect(contact)}
                />
              ))}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
