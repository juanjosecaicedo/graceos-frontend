"use client";

import { useState } from "react";
import type { UIMessage } from "ai";
import { CheckIcon, CopyIcon, DownloadIcon, RotateCcwIcon } from "lucide-react";
import { MessageAction, MessageActions } from "@/components/ai-elements/message";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/context/i18n-context";
import { messageText } from "../utils/message-text";
import { downloadCsv, firstMarkdownTable } from "../utils/markdown-table";

interface Props {
  message: UIMessage;
  canRegenerate: boolean;
  onRegenerate: () => void;
}

export function AssistantMessageActions({ message, canRegenerate, onRegenerate }: Props) {
  const { t } = useTranslation();
  const [copied, setCopied] = useState(false);
  const text = messageText(message);
  const table = firstMarkdownTable(text);

  if (!text) return null;

  const copy = async () => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <MessageActions>
      <MessageAction label={t(copied ? "ai.assistant.actions.copied" : "ai.assistant.actions.copy")} onClick={copy}>
        {copied ? <CheckIcon className="size-4" /> : <CopyIcon className="size-4" />}
      </MessageAction>
      {canRegenerate && (
        <MessageAction label={t("ai.assistant.actions.regenerate")} onClick={onRegenerate}>
          <RotateCcwIcon className="size-4" />
        </MessageAction>
      )}
      {table && (
        <Button
          variant="outline"
          size="sm"
          className="ml-auto h-7 text-xs"
          onClick={() => downloadCsv(table, `${t("ai.assistant.actions.csv_filename")}.csv`)}
        >
          <DownloadIcon className="size-3.5" /> {t("ai.assistant.actions.download_csv")}
        </Button>
      )}
    </MessageActions>
  );
}
