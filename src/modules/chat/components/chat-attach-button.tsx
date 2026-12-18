"use client";

import { useRef, type ChangeEvent } from "react";
import { PaperclipIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/context/i18n-context";

interface Props {
  onFiles: (files: File[]) => void;
  disabled?: boolean;
}

export function ChatAttachButton({ onFiles, disabled }: Props) {
  const { t } = useTranslation();
  const inputRef = useRef<HTMLInputElement>(null);

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    onFiles(Array.from(e.target.files || []));
    e.target.value = "";
  };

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
      <Button
        type="button"
        variant="ghost"
        size="icon"
        onClick={() => inputRef.current?.click()}
        disabled={disabled}
        title={t("chat.input.attach_tooltip")}
        aria-label={t("chat.input.attach_tooltip")}
        className="size-11 shrink-0 rounded-xl text-muted-foreground hover:text-foreground"
      >
        <PaperclipIcon className="size-5" aria-hidden="true" />
      </Button>
    </>
  );
}
