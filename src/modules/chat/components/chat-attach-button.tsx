"use client";

import { useRef, type ChangeEvent } from "react";
import { BarChart3Icon, FileIcon, PaperclipIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useTranslation } from "@/context/i18n-context";
import { useOpenPollComposer } from "./chat-poll-context";

interface Props {
  onFiles: (files: File[]) => void;
  disabled?: boolean;
}

const TRIGGER = "size-11 shrink-0 rounded-xl text-muted-foreground hover:text-foreground";

/** El clip: archivos y, dentro de un chat, también una encuesta. */
export function ChatAttachButton({ onFiles, disabled }: Props) {
  const { t } = useTranslation();
  const inputRef = useRef<HTMLInputElement>(null);
  const openPoll = useOpenPollComposer();

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    onFiles(Array.from(e.target.files || []));
    e.target.value = "";
  };
  const pickFiles = () => inputRef.current?.click();
  const icon = <PaperclipIcon className="size-5" aria-hidden="true" />;

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        multiple
        accept="image/*,audio/*,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.csv,.txt,.zip"
        onChange={handleChange}
        disabled={disabled}
        className="hidden"
      />
      {openPoll ? (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button type="button" variant="ghost" size="icon" disabled={disabled} className={TRIGGER}
              title={t("chat.input.attach_menu")} aria-label={t("chat.input.attach_menu")}>{icon}</Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" side="top">
            <DropdownMenuItem onSelect={pickFiles}><FileIcon aria-hidden="true" /> {t("chat.input.attach_files")}</DropdownMenuItem>
            <DropdownMenuItem onSelect={openPoll}><BarChart3Icon aria-hidden="true" /> {t("chat.poll.label")}</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ) : (
        <Button type="button" variant="ghost" size="icon" onClick={pickFiles} disabled={disabled} className={TRIGGER}
          title={t("chat.input.attach_tooltip")} aria-label={t("chat.input.attach_tooltip")}>{icon}</Button>
      )}
    </>
  );
}
