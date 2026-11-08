"use client";

import { Badge } from "@/components/ui/badge";
import { MailsIcon, MessageCircleIcon } from "lucide-react";

interface TemplateTypeBadgeProps {
  type: string;
}

export function TemplateTypeBadge({ type }: TemplateTypeBadgeProps) {
  const isEmail = type === "email";

  return (
    <Badge
      variant={isEmail ? "outline" : "secondary"}
      className={`font-mono text-xs gap-1 py-0.5 px-2 ${
        isEmail
          ? "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/25"
          : "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/25"
      }`}
    >
      {isEmail ? (
        <MailsIcon className="size-3 shrink-0" />
      ) : (
        <MessageCircleIcon className="size-3 shrink-0" />
      )}
      <span>{isEmail ? "Email" : "WhatsApp"}</span>
    </Badge>
  );
}

